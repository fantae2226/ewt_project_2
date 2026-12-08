'use server'

import { openDB } from "@/lib/db";
import { refreshPages } from "@/lib/refresh";
import { requireRole } from "@/lib/auth";

export async function markPickedUp(id: number){
    await requireRole("depot");

    const db = await openDB();
    await db.run(
        `UPDATE loan_requests SET status = 'picked_up', picked_up_at = datetime('now', 'localtime') WHERE id = ?`, [id]
    );

    await refreshPages(id);
}

export async function markReturned(id:number) {
    await requireRole("depot");
    
    const db = await openDB();
    await db.run(
        `UPDATE loan_requests SET status = 'returned', returned_at = datetime('now', 'localtime') WHERE id = ?`, [id]
    );

    await refreshPages(id);
}