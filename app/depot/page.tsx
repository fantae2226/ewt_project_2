import { openDB } from "@/lib/db";
import { LoanRequestWithItem } from "@/lib/types";
import { RequestDetails } from "@/components/RequestDetails";
import { markPickedUp, markReturned } from "./actions";
import { getServerSession } from "next-auth";
import { authOptions } from "../api/auth/[...nextauth]/route";
import Link from "next/link";
import styles from "./styles.module.css";

export default async function DepotPage(){
    const session = await getServerSession(authOptions);

    if (!session || session.user.role !== "depot") {
        return (
            <div style={{ textAlign: "center", marginTop: "3rem" }}>
                <h2>Access Denied</h2>
                <p>You must be logged in as Depot Staff to view this page.</p>
                <Link href="/login">Go to Login</Link>
            </div>
        );
    }
    
    const db = await openDB();

    const readyForPickup: LoanRequestWithItem[] = await db.all(
        `SELECT loan_requests.*, equipment.name AS equipment_name
        FROM loan_requests
        JOIN equipment ON equipment.id = loan_requests.equipment_id
        WHERE loan_requests.status = 'approved'
        ORDER BY loan_requests.needed_from`
    );

    const currentlyOut: LoanRequestWithItem[] = await db.all(
        `SELECT loan_requests.*, equipment.name AS equipment_name
        FROM loan_requests
        JOIN equipment ON equipment.id = loan_requests.equipment_id
        WHERE loan_requests.status = 'picked_up'
        ORDER BY loan_requests.needed_until`
    );

        return (
            <div>
                <h1>Depot</h1>

                <h2>Ready for Pickup</h2>
                {readyForPickup.length == 0 && <p className={styles.empty}>Nothing waiting for pickup.</p>}
                {
                    readyForPickup.map( request => (
                    <div key={request.id} className={styles.card}>
                        <RequestDetails request={request} />
                        <div className={styles.card_actions}>
                            <form action={markPickedUp.bind(null, request.id)}>
                                <input type="submit" value="Mark picked up" />
                            </form>
                        </div>
                    </div>
                    ))
                }

                <h2>Currently Out</h2>
                {currentlyOut.length == 0 && <p className={styles.empty}>Nothing currently out.</p>}
                {
                    currentlyOut.map( request => (
                    <div key={request.id} className={styles.card}>
                        <RequestDetails request={request} />
                        <div className={styles.card_actions}>
                            <form action={markReturned.bind(null, request.id)}>
                                <input type="submit" value="Mark returned" />
                            </form>
                        </div>
                    </div>
                    ))
                }
            </div>
        );

}