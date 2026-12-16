import { hash } from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { isNonEmptyString, json, readBody, requireAdmin } from "@/lib/api-auth";

// Never expose the password hash
const accountSelect = {
  id: true,
  Username: true,
  Email: true,
  permissionsId: true,
} as const;

export async function GET() {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  const accounts = await prisma.account.findMany({ select: accountSelect });
  return json(accounts);
}

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  const body = await readBody(request);
  if (!body) return json({ error: "Ongeldige JSON" }, 400);

  const { Username, Email, Password, permissionsId } = body;

  if (
    !isNonEmptyString(Username) ||
    !isNonEmptyString(Email) ||
    !isNonEmptyString(Password) ||
    !Number.isInteger(permissionsId)
  ) {
    return json(
      { error: "Username, Email, Password en permissionsId zijn verplicht" },
      400
    );
  }

  try {
    const newAccount = await prisma.account.create({
      data: {
        Username: Username.trim(),
        Email: Email.trim(),
        Password: await hash(Password, 12),
        permissionsId: permissionsId as number,
      },
      select: accountSelect,
    });

    return json(newAccount, 201);
  } catch (error) {
    console.error("Error creating account:", error);
    return json({ error: "Account aanmaken mislukt" }, 500);
  }
}

export async function archive(id: number) {
  return prisma.pinPoints.update({
    where: { id },
    data: {
      isArchived: true,
      archivedAt: new Date(),
    },
  });
}

export async function unarchive(id: number) {
  return prisma.pinPoints.update({
    where: { id },
    data: {
      isArchived: false,
      archivedAt: null,
    },
  });
}