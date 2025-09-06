import CredentialsProvider from "next-auth/providers/credentials";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { prisma } from "@/lib/prisma";
import NextAuth from "next-auth";
import bcrypt from "bcryptjs";

type NextAuthOptions = Parameters<typeof NextAuth>[0];

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma),
  providers: [
    CredentialsProvider({
      id: "credentials",
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "text", placeholder: "you@example.com" },
        password: { label: "Password", type: "password" },
      },
      async authorize(
        credentials: Record<string, unknown> | undefined
      ) {
        const email = typeof credentials?.email === "string" ? credentials.email : undefined;
        const password = typeof credentials?.password === "string" ? credentials.password : undefined;
        const remember = typeof credentials?.remember === "string" ? credentials.remember === "true" : false;
        
        if (!email || !password) return null;

        const user = await prisma.user.findUnique({ where: { email } });
        if (!user || !user.password) return null;

        const isValid = await bcrypt.compare(password, user.password as string);
        if (!isValid) return null;

        return { 
          id: user.id, 
          name: user.name ?? undefined, 
          email: user.email ?? undefined,
          remember 
        };
      },
    }),
  ],
  secret: process.env.NEXTAUTH_SECRET,
  session: { 
    strategy: "jwt",
    maxAge: 24 * 60 * 60, // 1 day par défaut
  },
  callbacks: {
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.sub!;
      }
      return session;
    },
    async jwt({ token, user, account }) {
      if (user) {
        token.id = user.id;
        // Si c'est la première connexion, stocker le choix "remember"
        if (account && (user as any).remember) {
          token.remember = true;
          token.exp = Math.floor(Date.now() / 1000) + (30 * 24 * 60 * 60); // 30 jours
        } else if (account) {
          token.remember = false;
          token.exp = Math.floor(Date.now() / 1000) + (24 * 60 * 60); // 1 jour
        }
      }
      return token;
    },
  },
};

export const { handlers, auth } = NextAuth(authOptions);
