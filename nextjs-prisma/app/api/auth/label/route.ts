import { prisma } from "@/lib/prisma";
import { isNonEmptyString, json, readBody, requireAdmin } from "@/lib/api-auth";

export async function GET() {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  const labels = await prisma.label.findMany();
  return json(labels);
}

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  const body = await readBody(request);
  if (
    !body ||
    !isNonEmptyString(body.LabelName) ||
    !isNonEmptyString(body.LabelColor)
  ) {
    return json({ error: "Naam en kleur zijn verplicht." }, 400);
  }

  const label = await prisma.label.create({
    data: {
      LabelName: body.LabelName.trim(),
      LabelColor: body.LabelColor,
      accountId: Number(auth.session.user.id),
    },
    select: { id: true },
  });
  return json(label, 201);
}

export async function PUT(request: Request) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  const body = await readBody(request);
  const id = Number(body?.Id);
  if (!body || !Number.isInteger(id) || id <= 0) {
    return json({ error: "Een geldig label-ID is verplicht." }, 400);
  }

  const data: { LabelName?: string; LabelColor?: string; archivedAt?: Date | null } = {};
  if (body.LabelName !== undefined) {
    if (!isNonEmptyString(body.LabelName)) {
      return json({ error: "Naam mag niet leeg zijn." }, 400);
    }
    data.LabelName = body.LabelName.trim();
  }
  if (body.LabelColor !== undefined) {
    if (!isNonEmptyString(body.LabelColor)) {
      return json({ error: "Kleur mag niet leeg zijn." }, 400);
    }
    data.LabelColor = body.LabelColor;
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

  const label = await prisma.label.update({
    where: { id },
    data,
    select: { id: true },
  });
  return json(label);
}

export async function DELETE(request: Request) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  const body = await readBody(request);
  const id = Number(body?.Id);
  if (!Number.isInteger(id) || id <= 0) {
    return json({ error: "Een geldig label-ID is verplicht." }, 400);
  }

  await prisma.label.delete({ where: { id } });
  return json({ id });
}
