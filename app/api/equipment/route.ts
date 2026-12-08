import { openDB } from "@/lib/db";
import { getSettings } from "@/lib/settings";

// Handles requests to /api/equipment
// Returns every piece of equipment

export async function GET(){
  const settings = await getSettings();

  if (!settings.apiEnabled){
    return Response.json({ error: "This endpoint is currently disabled" }, { status: 503 });
  }

  const db = await openDB();
  const results = await db.all("SELECT * FROM equipment ORDER BY name");

  return Response.json( results );
}