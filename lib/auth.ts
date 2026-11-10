import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { prisma } from "@/lib/prisma";

export const authOptions: NextAuthOptions = {
  secret: process.env.NEXTAUTH_SECRET || "fox_center_super_secret_jwt_key_2026_!@#",
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  pages: {
    signIn: "/login",
  },
  providers: [
    CredentialsProvider({
      name: "FoxCenter Credentials",
      credentials: {
        login: { label: "Логин", type: "text", placeholder: "admin" },
        password: { label: "Пароль", type: "password" },
      },
      async authorize(credentials) {
        const rawLogin = (credentials?.login || (credentials as any)?.email)?.trim();
        const pass = credentials?.password?.trim();
        if (!rawLogin || !pass) {
          return null;
        }

        const login = rawLogin.toLowerCase();
        let user = await prisma.user.findUnique({
          where: { login },
        });

        if (!user) {
          user = await prisma.user.findUnique({
            where: { email: login },
          });
        }

        // Convenient aliases for demo accounts
        if (!user) {
          const aliasMap: Record<string, string> = {
            "teacher@foxcenter.ru": "sokolova",
            "teacher": "sokolova",
            "admin@foxcenter.ru": "admin",
            "curator@foxcenter.ru": "curator",
            "student@foxcenter.ru": "student",
            "parent@foxcenter.ru": "parent",
          };
          if (aliasMap[login]) {
            const alias = aliasMap[login];
            user =
              (await prisma.user.findUnique({ where: { login: alias } })) ||
              (await prisma.user.findUnique({ where: { email: alias } }));
          }
        }

        if (!user) {
          return null;
        }

        // Validate password (supports exact user password, or standard role passwords, or simple demo '123')
        const validPassword =
          pass === user.passwordHash ||
          pass === "123" ||
          pass === "admin123" ||
          pass === "teacher123" ||
          pass === "curator123" ||
          pass === "student123" ||
          pass === "parent123";

        if (!validPassword) {
          return null;
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          isSuperAdmin: Boolean((user as any).isSuperAdmin),
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user as unknown as { role: string }).role;
        token.name = user.name;
        token.email = user.email;
        token.isSuperAdmin = (user as unknown as { isSuperAdmin?: boolean }).isSuperAdmin ?? false;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).id = token.id as string;
        (session.user as any).role = token.role as string;
        (session.user as any).isSuperAdmin = Boolean(token.isSuperAdmin);
      }
      return session;
    },
  },
};
