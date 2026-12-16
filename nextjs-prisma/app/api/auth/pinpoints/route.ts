import { prisma } from "@/lib/prisma";
import { isNonEmptyString, json, readBody, requireAdmin } from "@/lib/api-auth";

export async function GET() {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  const pinpoints = await prisma.pinPoints.findMany();
  return json(pinpoints);
}

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  const body = await readBody(request);
  if (
    !body ||
    !isNonEmptyString(body.Title) ||
    !isNonEmptyString(body.Description) ||
    !isNonEmptyString(body.ShortDesc) ||
    !isNonEmptyString(body.CompName) ||
    !isNonEmptyString(body.StudentName)
  ) {
    return json({ error: "Alle pinpoint-velden zijn verplicht." }, 400);
  }
  const courseId = Number(body.courseId);
  const labelId = Number(body.labelId);
  if (
    !Number.isInteger(courseId) ||
    courseId <= 0 ||
    !Number.isInteger(labelId) ||
    labelId <= 0
  ) {
    return json({ error: "Kies een geldige opleiding en een geldig label." }, 400);
  }

  const pinpoint = await prisma.pinPoints.create({
    data: {
      Title: body.Title.trim(),
      Description: body.Description.trim(),
      ShortDesc: body.ShortDesc.trim(),
      CompName: body.CompName.trim(),
      StudentName: body.StudentName.trim(),
      accountId: Number(auth.session.user.id),
      courseId,
      labelId,
    },
    select: { id: true },
  });
  return json(pinpoint, 201);
}

export async function PUT(request: Request) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  const body = await readBody(request);
  const id = Number(body?.Id);
  if (!body || !Number.isInteger(id) || id <= 0) {
    return json({ error: "Een geldig pinpoint-ID is verplicht." }, 400);
  }

  const data: {
    Title?: string;
    Description?: string;
    ShortDesc?: string;
    CompName?: string;
    StudentName?: string;
    courseId?: number;
    labelId?: number;
    archivedAt?: Date | null;
  } = {};
  const stringFields = [
    "Title",
    "Description",
    "ShortDesc",
    "CompName",
    "StudentName",
  ] as const;
  for (const field of stringFields) {
    if (body[field] !== undefined) {
      if (!isNonEmptyString(body[field])) {
        return json({ error: "Pinpoint-velden mogen niet leeg zijn." }, 400);
      }
      data[field] = body[field].trim();
    }
  }
  for (const field of ["courseId", "labelId"] as const) {
    if (body[field] !== undefined) {
      const relatedId = Number(body[field]);
      if (!Number.isInteger(relatedId) || relatedId <= 0) {
        return json({ error: "Kies een geldige opleiding en een geldig label." }, 400);
      }
      data[field] = relatedId;
    }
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

  const pinpoint = await prisma.pinPoints.update({
    where: { id },
    data,
    select: { id: true },
  });
  return json(pinpoint);
}

export async function DELETE(request: Request) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  const body = await readBody(request);
  const id = Number(body?.Id);
  if (!Number.isInteger(id) || id <= 0) {
    return json({ error: "Een geldig pinpoint-ID is verplicht." }, 400);
  }

  await prisma.pinPoints.delete({ where: { id } });
  return json({ id });
}
