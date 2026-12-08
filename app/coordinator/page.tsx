import { openDB } from "@/lib/db";
import { LoanRequest, LoanRequestWithItem } from "@/lib/types";
import { RequestDetails } from "@/components/RequestDetails";
import { approveRequest, denyRequest } from "./actions";
import { getServerSession } from "next-auth";
import { authOptions } from "../api/auth/[...nextauth]/route";
import Link from "next/link";
import styles from "./styles.module.css";

export default async function CoordinatorPage(){

    const session = await getServerSession(authOptions);
    if(!session || session.user.role !== "coordinator") {
        return (
            <div style={{ textAlign: "center", marginTop: "3rem" }}>
                <h2>Access Denied</h2>
                <p>You must be logged in as the Coordinator to view this page.</p>
                <Link href="/login">Go to Login</Link>
            </div>
        );
    }

    const db = await openDB();

    const pending: LoanRequestWithItem[] = await db.all(
        `SELECT loan_requests.*, equipment.name AS equipment_name
        FROM loan_requests
        JOIN equipment ON equipment.id = loan_requests.equipment_id
        WHERE loan_requests.status = 'pending'
        ORDER BY loan_requests.needed_from`
    );

    // For each pending request, find approved or picked-up bookings of the
    // same item whose dates overlap with it
    const conflicts: { [id: number]: LoanRequest[] } = {};
    for (const request of pending)
    {
        conflicts[request.id] = await db.all(
        `SELECT * FROM loan_requests
        WHERE equipment_id = ?
            AND id != ?
            AND status IN ('approved', 'picked_up')
            AND needed_from <= ?
            AND needed_until >= ?`,
        [request.equipment_id, request.id, request.needed_until, request.needed_from]
        );
    }

    // Picked up but past their return date
    const overdue: LoanRequestWithItem[] = await db.all(
        `SELECT loan_requests.*, equipment.name AS equipment_name
        FROM loan_requests
        JOIN equipment ON equipment.id = loan_requests.equipment_id
        WHERE loan_requests.status = 'picked_up'
        AND loan_requests.needed_until < date('now', 'localtime')
        ORDER BY loan_requests.needed_until`
    );

    return (
        <div>
        <h1>Coordinator</h1>

        <h2>Pending Requests</h2>
        <table className={styles.requests_table}>
            <thead>
            <tr><th>Request</th><th>Conflicts</th><th>Approve</th><th>Deny</th></tr>
            </thead>
            <tbody>
            {
                pending.map( request => (
                <tr key={request.id}>
                    <td><RequestDetails request={request} /></td>
                    <td>
                    {
                        conflicts[request.id].map( other => (
                        <div key={other.id}>
                            ⚠ Overlaps {other.tracking_code} ({other.status},
                            {" "}{other.needed_from} to {other.needed_until})
                        </div>
                        ))
                    }
                    </td>
                    <td>
                    <form action={approveRequest.bind(null, request.id)}>
                        <input type="submit" value="Approve" />
                    </form>
                    </td>
                    <td>
                    <form action={denyRequest.bind(null, request.id)}>
                        <input type="text" name="reason" placeholder="Reason" required />
                        <input type="submit" value="Deny" />
                    </form>
                    </td>
                </tr>
                ))
            }
            </tbody>
        </table>

        <h2>Overdue Loans</h2>
        <table className={styles.requests_table}>
            <thead>
            <tr><th>Request</th><th>Was due</th></tr>
            </thead>
            <tbody>
            {
                overdue.map( request => (
                <tr key={request.id}>
                    <td><RequestDetails request={request} /></td>
                    <td>{request.needed_until}</td>
                </tr>
                ))
            }
            </tbody>
        </table>
        </div>
    );
}