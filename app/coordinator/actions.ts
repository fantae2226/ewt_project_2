'use server'

import { openDB } from "@/lib/db";
import { refreshPages } from "@/lib/refresh";
import { requireRole } from "@/lib/auth";


export async function approveRequest(id: number){
    await requireRole("coordinator");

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
    await requireRole("coordinator");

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