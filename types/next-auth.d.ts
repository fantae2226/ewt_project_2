// Tells TypeScript that users, sessions and tokens in this app also carry a role.
// (NextAuth's built-in types only know about name, email and image.)
import { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface User {
    role: string;
  }

  interface Session {
    user: {
      role: string;
    } & DefaultSession["user"];
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    role: string;
  }
}