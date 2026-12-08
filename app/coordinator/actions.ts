'use server'

import { openDB } from "@/lib/db";
import { refreshPages } from "@/lib/refresh";


export async function approveRequest(id: number){
    const db = await openDB();
    await db.run(
        `UPDATE loan_requests
        SET status = 'approved', decided_at = datetime('now', 'localtime')
        WHERE id = ?`,
        [id]
    );

    await refreshPages(id);
}

export async function denyRequest(id: number, formData: FormData){
    const reason = formData.get("reason");

    const db = await openDB();
    await db.run(
        `UPDATE loan_requests
        SET status = 'denied', decision_reason = ?, decided_at = datetime('now', 'localtime')
        WHERE id = ?`,
        [reason, id]
    );

    await refreshPages(id);
}