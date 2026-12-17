import { prisma } from "@/lib/prisma";
import {
  isNonEmptyString,
  json,
  readBody,
  requireAdmin,
  requireAdministrator,
} from "@/lib/api-auth";

const isCoordinate = (
  value: unknown,
  min: number,
  max: number,
): value is number =>
  typeof value === "number" &&
  Number.isFinite(value) &&
  value >= min &&
  value <= max;

export async function GET() {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  const pinPoints = await prisma.pinPoints.findMany({
    where: { archivedAt: null },
    select: {
      id: true,
      Title: true,
      Description: true,
      ShortDesc: true,
      CompName: true,
      StudentName: true,
      latitude: true,
      longitude: true,
      courseId: true,
      labelId: true,
    },
    orderBy: { id: "asc" },
  });
  return json(pinPoints);
}

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  const body = await readBody(request);
  const courseId = Number(body?.courseId);
  const labelId = Number(body?.labelId);
  const title = body?.Title;
  const description = body?.Description;
  const shortDescription = body?.ShortDesc;
  const componentName = body?.CompName;
  const studentName = body?.StudentName;

  if (
    !isCoordinate(body?.latitude, -90, 90) ||
    !isCoordinate(body?.longitude, -180, 180)
  ) {
    return json(
      {
        error:
          "Vul een geldige breedtegraad (-90 tot 90) en lengtegraad (-180 tot 180) in.",
      },
      400,
    );
  }

  if (
    !body ||
    !Number.isInteger(courseId) ||
    courseId <= 0 ||
    !Number.isInteger(labelId) ||
    labelId <= 0 ||
    !isNonEmptyString(title) ||
    !isNonEmptyString(description) ||
    !isNonEmptyString(shortDescription) ||
    !isNonEmptyString(componentName) ||
    !isNonEmptyString(studentName)
  ) {
    return json({ error: "Vul alle pinpoint-velden geldig in." }, 400);
  }

  const pinpoint = await prisma.pinPoints.create({
    data: {
      Title: title.trim(),
      Description: description.trim(),
      ShortDesc: shortDescription.trim(),
      CompName: componentName.trim(),
      StudentName: studentName.trim(),
      latitude: body.latitude,
      longitude: body.longitude,
      course: { connect: { id: courseId } },
      label: { connect: { id: labelId } },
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
    latitude?: number;
    longitude?: number;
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
        return json(
          { error: "Kies een geldige opleiding en een geldig label." },
          400,
        );
      }
      data[field] = relatedId;
    }
  }
  if (body.latitude !== undefined || body.longitude !== undefined) {
    if (
      !isCoordinate(body.latitude, -90, 90) ||
      !isCoordinate(body.longitude, -180, 180)
    ) {
      return json(
        {
          error:
            "Vul een geldige breedtegraad (-90 tot 90) en lengtegraad (-180 tot 180) in.",
        },
        400,
      );
    }
    data.latitude = body.latitude;
    data.longitude = body.longitude;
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
  const auth = await requireAdministrator();
  if (!auth.ok) return auth.response;

  const body = await readBody(request);
  const id = Number(body?.Id);
  if (!Number.isInteger(id) || id <= 0) {
    return json({ error: "Een geldig pinpoint-ID is verplicht." }, 400);
  }

  await prisma.pinPoints.delete({ where: { id } });
  return json({ id });
}