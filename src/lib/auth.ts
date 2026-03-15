import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";

export const { handlers, signIn, signOut, auth } = NextAuth({
  trustHost: true,
  providers: [
    Credentials({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
        displayName: { label: "Display Name", type: "text" },
        isRegistering: { label: "Is Registering", type: "text" },
        isAnonymous: { label: "Is Anonymous", type: "text" },
      },
      async authorize(credentials) {
        const { email, password, displayName, isRegistering, isAnonymous } =
          credentials as {
            email?: string;
            password?: string;
            displayName?: string;
            isRegistering?: string;
            isAnonymous?: string;
          };

        // Anonymous registration
        if (isAnonymous === "true") {
          const id = `UM-${Math.floor(100000 + Math.random() * 900000)}`;
          const name = displayName || `Anonymous${Math.floor(Math.random() * 9999)}`;
          await db.insert(users).values({
            id,
            displayName: name,
            isAnonymous: true,
          });
          return { id, name, email: null };
        }

        // Email registration
        if (isRegistering === "true") {
          if (!email || !password || !displayName) return null;
          const existing = await db
            .select()
            .from(users)
            .where(eq(users.email, email));
          if (existing.length > 0) return null;

          const id = `UM-${Math.floor(100000 + Math.random() * 900000)}`;
          const passwordHash = await bcrypt.hash(password, 10);
          await db.insert(users).values({
            id,
            displayName,
            email,
            passwordHash,
            isAnonymous: false,
          });
          return { id, name: displayName, email };
        }

        // Email login
        if (!email || !password) return null;
        const result = await db
          .select()
          .from(users)
          .where(eq(users.email, email));
        if (result.length === 0) return null;

        const user = result[0];
        if (!user.passwordHash) return null;
        if (user.isBanned) return null;

        const valid = await bcrypt.compare(password, user.passwordHash);
        if (!valid) return null;

        return { id: user.id, name: user.displayName, email: user.email };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
      }
      return session;
    },
  },
  pages: {
    signIn: "/auth/signin",
  },
  session: {
    strategy: "jwt",
  },
});
