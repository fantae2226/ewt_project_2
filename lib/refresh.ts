import { revalidatePath } from "next/cache";
import { openDB } from "./db";

//refresh every page that shows this request
//used by coordinator and depot
export async function refreshPages(id: number){
    const db = await openDB();
    const request = await db.get("SELECT tracking_code FROM loan_requests WHERE id = ?", [id]);

    revalidatePath("/coordinator");
    revalidatePath("/depot");
    revalidatePath(`/status/${request.tracking_code}`);
}