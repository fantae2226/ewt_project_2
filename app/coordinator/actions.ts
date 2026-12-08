'use server'

import { revalidatePath } from "next/cache";
import { openDB } from "@/lib/db";

//refresh every page that shows this request
async function refreshPages(id: number){
    const db = await openDB();
    const request = await db.get("SELECT tracking_code FROM loan_requests WHERE id = ?", [id]);

    revalidatePath("/coordinator");
    revalidatePath("/depot");
    revalidatePath(`/status/${request.tracking_code}`);
}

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