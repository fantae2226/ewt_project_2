import { openDB } from "@/lib/db";

// Reads the single row of the settings table.
// Used by the Coordinator's settings page and by both API routes.
export async function getSettings(){
    const db = await openDB();
    const row = await db.get("SELECT api_enabled FROM settings WHERE id = 1");

    return { apiEnabled: row.api_enabled === 1 };
}