import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

// Stops a server action unless the logged-in user has the given role.
// Pages hide buttons from the wrong role, but a server action can still be
// called directly, so each action checks for itself.
export async function requireRole(role: string){
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== role){
    throw new Error("Not authorized");
  }
}