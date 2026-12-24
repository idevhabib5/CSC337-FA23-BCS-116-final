import type { NextAuthOptions } from "next-auth";
import Credentials from "next-auth/providers/credentials";
export const base = () => process.env.API_BASE_URL!;
export const options: NextAuthOptions = {
  pages: { signIn: "/login" },
  session: { strategy: "jwt", maxAge: 3600 },
  providers: [
    Credentials({
      credentials: { username: {}, password: { type: "password" } },
      async authorize(c) {
        const res = await fetch(base() + "/auth/login", {
          method: "POST",
          body: JSON.stringify({
            username: c?.username,
            password: c?.password,
          }),
          headers: { "Content-Type": "application/json" },
        });
        if (!res.ok) return null;
        const { accessToken, user } = await res.json();
        return { ...user, accessToken };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      return user ? { ...token, ...user } : token;
    },
    async session({ session, token }) {
      Object.assign(session.user!, { role: token.role });
      return session;
    },
  },
};
