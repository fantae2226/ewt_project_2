import { openDB } from "@/lib/db";
import { Equipment } from "@/lib/types";
import { RequestForm } from "@/components/RequestForm";

export default async function RequestPage(){
    const db = await openDB();
    const equipment: Equipment[] = await db.all("SELECT * FROM equipment ORDER BY name");

    return (
        <div>
            <h1>Request Equipment</h1>
            <RequestForm equipment={equipment} />
        </div>
    );
}