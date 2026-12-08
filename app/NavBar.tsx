"use client";

import { useSession, signOut } from "next-auth/react";
import Link from "next/link";

export default function NavBar() {
  const { data: session, status } = useSession();

  return (
    <nav className="navbar" style={{ padding: "1rem", borderBottom: "1px solid #ccc", textAlign: "center" }}>
      <Link href="/">Home</Link>
      {" | "}
      <Link href="/equipment">Equipment</Link>
      {" | "}
      <Link href="/request">Request Equipment</Link>
      {" | "}
      <Link href="/status">Check Status</Link>
      {" | "}
      {status === "authenticated" && session.user.role === "coordinator" && (
        <>
          <Link href="/coordinator">Coordinator</Link>
          {" | "}
          <Link href="/coordinator/settings">Settings</Link>
          {" | "}
        </>
      )}
      {status === "authenticated" && session.user.role === "depot" && (
        <>
          <Link href="/depot">Depot</Link>
          {" | "}
        </>
      )}

      {status === "authenticated" ? (
        <button onClick={() => signOut({ callbackUrl: "/" })}>Logout</button>
      ) : (
        <Link href="/login">Staff Login</Link>
      )}
    </nav>
  );
}