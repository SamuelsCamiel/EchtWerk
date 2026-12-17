import { getServerSession } from "next-auth";
import { authOptions, getActiveAccountPermissionsId } from "@/lib/auth";
import {
  ADMINISTRATOR_PERMISSION_ID,
  ADMIN_PERMISSION_ID,
} from "@/lib/permissions";

export function json(data: unknown, status = 200) {
  return Response.json(data, { status });
}

/**
 * Checks that the request comes from a logged-in admin or administrator.
 * Usage:
 *   const auth = await requireAdmin();
 *   if (!auth.ok) return auth.response;
 */
async function requirePermissions(allowedPermissionIds: number[]) {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    return {
      ok: false as const,
      response: json({ error: "Niet ingelogd" }, 401),
    };
  }

  const permissionsId = await getActiveAccountPermissionsId(session.user.id);
  if (permissionsId === null) {
    return {
      ok: false as const,
      response: json({ error: "Niet ingelogd" }, 401),
    };
  }

  if (!allowedPermissionIds.includes(permissionsId)) {
    return {
      ok: false as const,
      response: json({ error: "Geen toegang" }, 403),
    };
  }

  return { ok: true as const, session, permissionsId };
}

export async function requireAdmin() {
  return requirePermissions([ADMIN_PERMISSION_ID, ADMINISTRATOR_PERMISSION_ID]);
}

export async function requireAdministrator() {
  return requirePermissions([ADMINISTRATOR_PERMISSION_ID]);
}

export async function readBody(request: Request) {
  try {
    const body = await request.json();
    return body && typeof body === "object"
      ? (body as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}

export const isNonEmptyString = (value: unknown): value is string =>
  typeof value === "string" && value.trim().length > 0;
