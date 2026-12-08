import NextAuth, { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcrypt";
import { openDB } from "@/lib/db";

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "text" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {

        if (!credentials) {
          return null;
        }

        const db = await openDB();

        // Try to find user by email
        const user = await db.get("SELECT * FROM users WHERE email = ?", [
          credentials.email
        ]);

        if (!user) {
          console.log("No user found for", credentials.email);
          return null;
        }

        // Compare passwords
        const valid = await bcrypt.compare(credentials.password, user.password);
        if (!valid) {
          console.log("Invalid password");
          return null;
        }

        console.log("Login successful:", user.email);
        return {
          id: String(user.id),
          email: user.email,
          role: user.role
        };
      }
    })
  ],

  session: {
    strategy: "jwt"
  },

  callbacks: {
    // copy the role onto the token when the user first logs in
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role;
      }
      return token;
    },
    // copy the role from the token onto the session object
    async session({ session, token }) {
      session.user.role = token.role;
      return session;
    }
  },

  pages: {
    signIn: "/login"
  }
};

// Create the route handlers
const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };