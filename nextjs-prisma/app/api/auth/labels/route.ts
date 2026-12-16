import { prisma } from "@/lib/prisma";
import { isNonEmptyString, json, readBody, requireAdmin } from "@/lib/api-auth";

// Public: the frontend filters need to read labels
export async function GET() {
  const labels = await prisma.label.findMany();
  return json(labels);
}

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  const body = await readBody(request);
  if (!body) return json({ error: "Ongeldige JSON" }, 400);

  const { LabelColor, LabelName } = body;

  if (!isNonEmptyString(LabelColor) || !isNonEmptyString(LabelName)) {
    return json({ error: "LabelColor en LabelName zijn verplicht" }, 400);
  }

  try {
    const newLabel = await prisma.label.create({
      data: {
        LabelColor: LabelColor.trim(),
        LabelName: LabelName.trim(),
        // Taken from the session, not from the request body
        accountId: Number(auth.session.user.id),
      },
    });

    return json(newLabel, 201);
  } catch (error) {
    console.error("Error creating label:", error);
    return json({ error: "Label aanmaken mislukt" }, 500);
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
