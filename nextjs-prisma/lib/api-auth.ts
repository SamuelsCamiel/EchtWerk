import { getServerSession } from "next-auth";
import { authOptions, isAccountActive } from "@/lib/auth";

export function json(data: unknown, status = 200) {
  return Response.json(data, { status });
}

/**
 * Checks that the request comes from a logged-in Admin.
 * Usage:
 *   const auth = await requireAdmin();
 *   if (!auth.ok) return auth.response;
 */
export async function requireAdmin() {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    return {
      ok: false as const,
      response: json({ error: "Niet ingelogd" }, 401),
    };
  }

  if (session.user.role !== "Admin") {
    return {
      ok: false as const,
      response: json({ error: "Geen toegang" }, 403),
    };
  }

  if (!(await isAccountActive(session.user.id))) {
    return {
      ok: false as const,
      response: json({ error: "Niet ingelogd" }, 401),
    };
  }

  return { ok: true as const, session };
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

//lalal
