'use server'

import { revalidatePath } from "next/cache";
import { openDB } from "@/lib/db";
import { requireRole } from "@/lib/auth";

export async function setApiEnabled(enabled: boolean){
    await requireRole("coordinator");

    const db = await openDB();
    await db.run("UPDATE settings SET api_enabled = ? WHERE id = 1", [enabled ? 1 : 0]);

    revalidatePath("/coordinator/settings");
}