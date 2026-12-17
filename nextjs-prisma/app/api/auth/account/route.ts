import { hash } from "bcryptjs";
import { prisma } from "@/lib/prisma";
import {
  isNonEmptyString,
  json,
  readBody,
  requireAdmin,
  requireAdministrator,
} from "@/lib/api-auth";
import { ADMIN_PERMISSION_ID } from "@/lib/permissions";

export async function GET() {
  const auth = await requireAdministrator();
  if (!auth.ok) return auth.response;

  const accounts = await prisma.account.findMany({
    select: {
      id: true,
      Username: true,
      Email: true,
      permissionsId: true,
      archivedAt: true,
    },
  });
  return json(accounts);
}

export async function POST(request: Request) {
  const auth = await requireAdministrator();
  if (!auth.ok) return auth.response;

  const body = await readBody(request);
  if (
    !body ||
    !isNonEmptyString(body.Username) ||
    !isNonEmptyString(body.Email) ||
    !isNonEmptyString(body.Password)
  ) {
    return json({ error: "Naam, e-mailadres en wachtwoord zijn verplicht." }, 400);
  }

  const permissionsId = Number(body.permissionsId);
  if (!Number.isInteger(permissionsId) || permissionsId <= 0) {
    return json({ error: "Kies een geldige rol." }, 400);
  }

  const account = await prisma.account.create({
    data: {
      Username: body.Username.trim(),
      Email: body.Email.trim(),
      Password: await hash(body.Password, 10),
      permissionsId,
    },
    select: { id: true },
  });
  return json(account, 201);
}

export async function PUT(request: Request) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  const body = await readBody(request);
  const id = Number(body?.Id);
  if (!body || !Number.isInteger(id) || id <= 0) {
    return json({ error: "Een geldig account-ID is verplicht." }, 400);
  }
  if (
    auth.permissionsId === ADMIN_PERMISSION_ID &&
    Object.keys(body).some((key) => key !== "Id" && key !== "archivedAt")
  ) {
    return json({ error: "Geen toegang" }, 403);
  }

  const data: {
    Username?: string;
    Email?: string;
    Password?: string;
    permissionsId?: number;
    archivedAt?: Date | null;
  } = {};
  if (body.Username !== undefined) {
    if (!isNonEmptyString(body.Username)) {
      return json({ error: "Naam mag niet leeg zijn." }, 400);
    }
    data.Username = body.Username.trim();
  }
  if (body.Email !== undefined) {
    if (!isNonEmptyString(body.Email)) {
      return json({ error: "E-mailadres mag niet leeg zijn." }, 400);
    }
    data.Email = body.Email.trim();
  }
  if (isNonEmptyString(body.Password)) {
    data.Password = await hash(body.Password, 10);
  }
  if (body.permissionsId !== undefined) {
    const permissionsId = Number(body.permissionsId);
    if (!Number.isInteger(permissionsId) || permissionsId <= 0) {
      return json({ error: "Kies een geldige rol." }, 400);
    }
    data.permissionsId = permissionsId;
  }
  if (body.archivedAt !== undefined) {
    if (body.archivedAt === null) {
      data.archivedAt = null;
    } else if (typeof body.archivedAt === "string") {
      const archivedAt = new Date(body.archivedAt);
      if (Number.isNaN(archivedAt.getTime())) {
        return json({ error: "Ongeldige archiefdatum." }, 400);
      }
      data.archivedAt = archivedAt;
    } else {
      return json({ error: "Ongeldige archiefdatum." }, 400);
    }
  }
  if (Object.keys(data).length === 0) {
    return json({ error: "Er zijn geen wijzigingen opgegeven." }, 400);
  }

  const account = await prisma.account.update({
    where: { id },
    data,
    select: { id: true },
  });
  return json(account);
}

export async function DELETE(request: Request) {
  const auth = await requireAdministrator();
  if (!auth.ok) return auth.response;

  const body = await readBody(request);
  const id = Number(body?.Id);
  if (!Number.isInteger(id) || id <= 0) {
    return json({ error: "Een geldig account-ID is verplicht." }, 400);
  }

  await prisma.account.delete({ where: { id } });
  return json({ id });
}
