import { NextRequest } from "next/server";
import { openDB } from "@/lib/db";
import { getSettings } from "@/lib/settings";

// Handles requests to /api/equipment/search

// http://localhost:3000/api/equipment/search?category=Audio
//  -> returns only equipment in the Audio category
//
// http://localhost:3000/api/equipment/search
//  -> returns all equipment

export async function GET(request: NextRequest){
    const settings = await getSettings();

    if (!settings.apiEnabled){
        return Response.json({ error: "This endpoint is currently disabled" }, { status: 503 });
    }

    // Retrieve the query parameter category
    const searchParams = request.nextUrl.searchParams;
    const category = searchParams.get('category');

    const db = await openDB();

    // if parameter doesn't exist return all data, otherwise just that category
    if (category == null){
        return Response.json( await db.all("SELECT * FROM equipment ORDER BY name") );
    } else{
        return Response.json( await db.all("SELECT * FROM equipment WHERE category = ? ORDER BY name", [category]));
    }
}