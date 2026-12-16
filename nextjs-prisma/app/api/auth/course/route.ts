import { prisma } from "@/lib/prisma";
import { isNonEmptyString, json, readBody, requireAdmin } from "@/lib/api-auth";

export async function GET() {
  const courses = await prisma.course.findMany({
    where: { archivedAt: null },
    select: { id: true, FilterName: true, FilterColor: true },
    orderBy: { FilterName: "asc" },
  });
  return json(courses);
}

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  const body = await readBody(request);
  if (
    !body ||
    !isNonEmptyString(body.FilterName) ||
    !isNonEmptyString(body.FilterColor)
  ) {
    return json({ error: "Naam en kleur zijn verplicht." }, 400);
  }

  const course = await prisma.course.create({
    data: {
      FilterName: body.FilterName.trim(),
      FilterColor: body.FilterColor,
      accountId: Number(auth.session.user.id),
    },
    select: { id: true },
  });
  return json(course, 201);
}

export async function PUT(request: Request) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  const body = await readBody(request);
  const id = Number(body?.Id);
  if (!body || !Number.isInteger(id) || id <= 0) {
    return json({ error: "Een geldig opleiding-ID is verplicht." }, 400);
  }

  const data: { FilterName?: string; FilterColor?: string; archivedAt?: Date | null } = {};
  if (body.FilterName !== undefined) {
    if (!isNonEmptyString(body.FilterName)) {
      return json({ error: "Naam mag niet leeg zijn." }, 400);
    }
    data.FilterName = body.FilterName.trim();
  }
  if (body.FilterColor !== undefined) {
    if (!isNonEmptyString(body.FilterColor)) {
      return json({ error: "Kleur mag niet leeg zijn." }, 400);
    }
    data.FilterColor = body.FilterColor;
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

  const course = await prisma.course.update({
    where: { id },
    data,
    select: { id: true },
  });
  return json(course);
}

export async function DELETE(request: Request) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  const body = await readBody(request);
  const id = Number(body?.Id);
  if (!Number.isInteger(id) || id <= 0) {
    return json({ error: "Een geldig opleiding-ID is verplicht." }, 400);
  }

  await prisma.course.delete({ where: { id } });
  return json({ id });
}
