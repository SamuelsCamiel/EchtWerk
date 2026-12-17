import type  { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { compare } from "bcryptjs";
import { prisma } from "@/lib/prisma";

export async function getActiveAccountPermissionsId(accountId: string) {
  const id = Number(accountId);
  if (!Number.isSafeInteger(id) || id <= 0) {
    return null;
  }

  const account = await prisma.account.findFirst({
    where: { id, archivedAt: null },
    select: { permissionsId: true },
  });

  return account?.permissionsId ?? null;
}

export const authOptions: NextAuthOptions = {
  session: {
    strategy: "jwt",
  },

  pages: {
    signIn: "/",
  },

  providers: [
    CredentialsProvider({
      name: "Credentials",

      credentials: {
        identifier: {
          label: "Gebruikersnaam of e-mailadres",
          type: "text",
        },
        password: {
          label: "Wachtwoord",
          type: "password",
        },
      },

      async authorize(credentials) {
        const identifier = credentials?.identifier?.trim();
        const password = credentials?.password;
        if (!identifier || !password) {
          return null;

        }

        const account = await prisma.account.findFirst({
          where: {
              archivedAt: null,
            OR: [
              { Username: identifier },
              { Email: identifier },
            ],
          },
          include: {
            permissions: true,
          },
        }).catch((error) => {
          console.error("Error fetching account:", error);
          return null;
        });

        if (!account) {

          return null;
        }

        const passwordIsValid = await compare(
          password,
          account.Password
        );

        if (!passwordIsValid) {
          return null;
        }

        return {
          id: String(account.id),
          name: account.Username,
          email: account.Email,
          role: account.permissions?.PermissionsDesc,
          permissionsId: account.permissionsId,
        };
      },
    }),
  ],

  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
      }

      if (typeof token.id === "string") {
        token.permissionsId =
          (await getActiveAccountPermissionsId(token.id)) ?? undefined;
      }

      return token;
    },

    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as string;
        session.user.permissionsId = token.permissionsId ?? 0;
      }

      return session;
    },
  },
};
