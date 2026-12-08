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
                {pending.length == 0 && <p className={styles.empty}>No pending requests.</p>}
                {
                    pending.map( request => (
                    <div key={request.id} className={styles.card}>
                        <RequestDetails request={request} />

                        {
                            conflicts[request.id].map( other => (
                            <p key={other.id} className={styles.conflict}>
                                ⚠ Overlaps {other.tracking_code} ({other.status},
                                {" "}{other.needed_from} to {other.needed_until})
                            </p>
                            ))
                        }

                        <div className={styles.card_actions}>
                            <form action={approveRequest.bind(null, request.id)}>
                                <input type="submit" value="Approve" className="btn-approve" />
                            </form>
                            <form action={denyRequest.bind(null, request.id)}>
                                <input type="text" name="reason" placeholder="Reason for denying" required />
                                <input type="submit" value="Deny" className="btn-deny" />
                            </form>
                        </div>
                    </div>
                    ))
                }

                <h2>Overdue Loans</h2>
                {overdue.length == 0 && <p className={styles.empty}>No overdue loans.</p>}
                {
                    overdue.map( request => (
                    <div key={request.id} className={`${styles.card} ${styles.card_overdue}`}>
                        <RequestDetails request={request} />
                        <p className={styles.overdue_text}>Was due {request.needed_until}</p>
                    </div>
                    ))
                }
            </div>
            );

}