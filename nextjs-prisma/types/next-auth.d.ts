
import type { DefaultSession, DefaultUser } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: string;
      permissionsId: number;
    } & DefaultSession["user"];
  }

  interface User extends DefaultUser {
    role: string;
    permissionsId: number;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
    role?: string;
    permissionsId?: number;
  }
}
