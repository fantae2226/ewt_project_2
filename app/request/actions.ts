'use server'

import { randomUUID } from "crypto";
import { revalidatePath } from "next/cache";
import { openDB } from "@/lib/db";
import { NewLoanRequest } from "@/lib/types";


export async function submitRequest(data: NewLoanRequest){

    //random tracking code requester uses on status page
    const trackingCode = randomUUID().slice(0, 8).toUpperCase();

    const db = await openDB();
    await db.run(
        'INSERT INTO loan_requests (tracking_code, equipment_id, requester_name, requester_email, department, purpose, needed_from, needed_until) VALUES ( ?, ? , ?, ?, ?, ?, ?, ?)', [trackingCode, data.equipment_id, data.requester_name, data.requester_email, data.department, data.purpose, data.needed_from, data.needed_until]
    );

    revalidatePath("/coordinator");

    return trackingCode;
}