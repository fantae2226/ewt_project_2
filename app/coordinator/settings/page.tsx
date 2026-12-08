import { getServerSession } from "next-auth";
import { authOptions } from "../../api/auth/[...nextauth]/route";
import Link from "next/link";
import { getSettings } from "@/lib/settings";
import { openDB } from "@/lib/db";
import { setApiEnabled } from "./actions";

export default async function SettingsPage(){
    const session = await getServerSession(authOptions);

    if (!session || session.user.role !== "coordinator") {
        return (
        <div style={{ textAlign: "center", marginTop: "3rem" }}>
            <h2>Access Denied</h2>
            <p>You must be logged in as the Coordinator to view this page.</p>
            <Link href="/login">Go to Login</Link>
        </div>
        );
    }

    const { apiEnabled } = await getSettings();
    // Every category that exists, for the search dropdown
    const db = await openDB();
    const categories: { category: string }[] = await db.all(
        "SELECT DISTINCT category FROM equipment ORDER BY category");

      return (
        <div>
            <h1>Settings</h1>
            <h2>Public Equipment API</h2>
            <p>The API is currently <strong>{apiEnabled ? "ON" : "OFF"}</strong>.</p>
            <p>
                Full collection: <Link href="/api/equipment" target="_blank">/api/equipment</Link>
            </p>
            <form action="/api/equipment/search" method="get" target="_blank">
                Search by category: &nbsp;
                <select name="category">
                {categories.map( c =>
                    <option key={c.category} value={c.category}>{c.category}</option>
                )}
                </select> &nbsp;
                <input type="submit" value="Open search endpoint" />
            </form>
            <br />
            <form action={setApiEnabled.bind(null, !apiEnabled)}>
                <input type="submit" value={apiEnabled ? "Disable API" : "Enable API"} />
            </form>
        </div>
    );
}