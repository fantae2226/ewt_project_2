import { openDB } from "@/lib/db";
import { LoanRequestWithItem } from "@/lib/types";

export default async function StatusPage({ params }: { params: Promise<{ code: string }> }){
    const { code } = await params;

    const db = await openDB();
    const request: LoanRequestWithItem | undefined = await db.get(
        `SELECT loan_requests.*, equipment.name AS equipment_name
        FROM loan_requests
        JOIN equipment ON equipment.id = loan_requests.equipment_id
        WHERE loan_requests.tracking_code = ?`,
        [code]
    );

    // Show msg if the code doesn't match any request
    if(!request) {
        return (
            <div>
                <h1>Request Not Found</h1>
                <p>No request found with tracking code: {code}.</p>
            </div>
        );
    }

    return (
        <div>
            <h1>Request {request.tracking_code}</h1>
            <p>Item: {request.equipment_name}</p>
            <p>Dates: {request.needed_from} to {request.needed_until}</p>
            <p>Status: <span className={`badge badge-${request.status}`}>{request.status.replace("_", " ")}</span></p>
            {request.decision_reason && <p>Reason: {request.decision_reason}</p>}

            <h2>History</h2>
            <p>Submitted: {request.created_at}</p>
            <p>Decided: {request.decided_at || "Not yet"}</p>
            <p>Picked up: {request.picked_up_at || "Not yet"}</p>
            <p>Returned: {request.returned_at || "Not yet"}</p>
        </div>
    );

}

//prebuild status pages for 20 most recent requests
export async function generateStaticParams(){
    const db = await openDB();
    const recent: { tracking_code: string }[] = await db.all(
        "SELECT tracking_code FROM loan_requests ORDER BY id DESC LIMIT 20");

    return recent.map((r) => ({
        code: r.tracking_code,
    }));
}