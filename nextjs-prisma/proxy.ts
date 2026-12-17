import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";
import { getActiveAccountPermissionsId } from "@/lib/auth";
import {
  ADMINISTRATOR_PERMISSION_ID,
  ADMIN_PERMISSION_ID,
} from "@/lib/permissions";

export async function proxy(request: NextRequest) {
  const token = await getToken({
    req: request,
    secret: process.env.NEXTAUTH_SECRET,
  });

  if (!token || typeof token.id !== "string") {
    return NextResponse.redirect(new URL("/", request.url));
  }

  const permissionsId = await getActiveAccountPermissionsId(token.id);
  if (
    permissionsId !== ADMIN_PERMISSION_ID &&
    permissionsId !== ADMINISTRATOR_PERMISSION_ID
  ) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
