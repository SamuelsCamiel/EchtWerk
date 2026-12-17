import { prisma } from "@/lib/prisma";
import {
  isNonEmptyString,
  json,
  readBody,
  requireAdmin,
  requireAdministrator,
} from "@/lib/api-auth";

const MAX_FILE_SIZE = 50 * 1024 * 1024;
const MEDIA_CHUNK_SIZE = 512 * 1024;
const MAX_TEXT_LENGTH = 16_000;
const MAX_GALLERY_FILES = 10;
const IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);
const MEDIA_TYPES = new Set([
  ...IMAGE_TYPES,
  "video/mp4",
  "video/webm",
  "video/quicktime",
]);

interface PinpointUploads {
  hoverImage: File[];
  mediaFiles: File[];
}

function isCoordinate(value: unknown, min: number, max: number): boolean {
  const parsed =
    typeof value === "number"
      ? value
      : typeof value === "string" && value.trim() !== ""
        ? Number(value)
        : NaN;
  return Number.isFinite(parsed) && parsed >= min && parsed <= max;
}

function coordinateValue(value: unknown): number {
  return typeof value === "number" ? value : Number(value);
}

function isValidText(value: unknown, maxLength: number): value is string {
  return isNonEmptyString(value) && value.trim().length <= maxLength;
}

function isFile(value: FormDataEntryValue): value is File {
  return typeof value !== "string" && value.size > 0;
}

async function readPinpointRequest(
  request: Request,
): Promise<{ body: Record<string, unknown> | null; uploads: PinpointUploads }> {
  const emptyUploads: PinpointUploads = { hoverImage: [], mediaFiles: [] };
  if (!request.headers.get("content-type")?.includes("multipart/form-data")) {
    return { body: await readBody(request), uploads: emptyUploads };
  }

  try {
    const formData = await request.formData();
    const body: Record<string, unknown> = {};
    formData.forEach((value, key) => {
      if (typeof value === "string") body[key] = value;
    });
    return {
      body,
      uploads: {
        hoverImage: formData.getAll("hoverImage").filter(isFile),
        mediaFiles: formData.getAll("mediaFiles").filter(isFile),
      },
    };
  } catch {
    return { body: null, uploads: emptyUploads };
  }
}

function validateUploads(uploads: PinpointUploads): string | null {
  if (uploads.hoverImage.length > 1) {
    return "Er kan maximaal één hoverafbeelding worden toegevoegd.";
  }
  if (uploads.mediaFiles.length > MAX_GALLERY_FILES) {
    return `Je kunt maximaal ${MAX_GALLERY_FILES} afbeeldingen of video's toevoegen.`;
  }

  const files = [...uploads.hoverImage, ...uploads.mediaFiles];
  if (files.some((file) => file.size > MAX_FILE_SIZE)) {
    return "Elk bestand mag maximaal 50 MB zijn.";
  }
  if (uploads.hoverImage.some((file) => !IMAGE_TYPES.has(file.type))) {
    return "De hoverafbeelding moet JPEG, PNG, WebP of GIF zijn.";
  }
  if (uploads.mediaFiles.some((file) => !MEDIA_TYPES.has(file.type))) {
    return "Gebruik JPEG, PNG, WebP, GIF, MP4, WebM of MOV voor media.";
  }
  return null;
}

function safeFileName(fileName: string): string {
  return fileName.replace(/[\r\n"]/g, "_").slice(0, 255);
}

async function storeUploads(
  database: Pick<typeof prisma, "pinpointMedia" | "pinpointMediaChunk">,
  pinpointId: number,
  uploads: PinpointUploads,
  replaceHoverImage: boolean,
) {
  if (replaceHoverImage && uploads.hoverImage.length > 0) {
    await database.pinpointMedia.deleteMany({
      where: { pinpointId, isHoverImage: true },
    });
  }

  const files = [
    ...uploads.hoverImage.map((file) => [file, true] as const),
    ...uploads.mediaFiles.map((file) => [file, false] as const),
  ];
  for (const [file, isHoverImage] of files) {
    const bytes = new Uint8Array(await file.arrayBuffer());
    const media = await database.pinpointMedia.create({
      data: {
        pinpointId,
        fileName: safeFileName(file.name),
        mimeType: file.type,
        fileSize: file.size,
        data: new Uint8Array(0),
        isHoverImage,
      },
      select: { id: true },
    });

    for (
      let offset = 0, sequence = 0;
      offset < bytes.length;
      offset += MEDIA_CHUNK_SIZE, sequence += 1
    ) {
      await database.pinpointMediaChunk.create({
        data: {
          mediaId: media.id,
          sequence,
          data: bytes.slice(offset, offset + MEDIA_CHUNK_SIZE),
        },
      });
    }
  }
}

export async function GET() {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  const pinPoints = await prisma.pinPoints.findMany({
    where: { archivedAt: null },
    select: {
      id: true,
      Title: true,
      Description: true,
      HoverText: true,
      Address: true,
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

  const { body, uploads } = await readPinpointRequest(request);
  const courseId = Number(body?.courseId);
  const labelId = Number(body?.labelId);
  const title = body?.Title;
  const hoverText = body?.HoverText;
  const clickText = body?.Description;
  const address = body?.Address;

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
    !isValidText(title, 191) ||
    !isValidText(hoverText, MAX_TEXT_LENGTH) ||
    !isValidText(clickText, MAX_TEXT_LENGTH) ||
    (address !== undefined &&
      (typeof address !== "string" || address.length > 255))
  ) {
    return json({ error: "Vul de verplichte pinpoint-velden geldig in." }, 400);
  }

  const uploadError = validateUploads(uploads);
  if (uploadError) return json({ error: uploadError }, 400);

  const pinpoint = await prisma.$transaction(async (transaction) => {
    const created = await transaction.pinPoints.create({
      data: {
        Title: title.trim(),
        HoverText: hoverText.trim(),
        Description: clickText.trim(),
        Address:
          typeof address === "string" && address.trim()
            ? address.trim()
            : null,
        latitude: coordinateValue(body.latitude),
        longitude: coordinateValue(body.longitude),
        course: { connect: { id: courseId } },
        label: { connect: { id: labelId } },
      },
      select: { id: true },
    });
    await storeUploads(transaction, created.id, uploads, false);
    return created;
  }, { timeout: 120_000 });

  return json(pinpoint, 201);
}

export async function PUT(request: Request) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  const { body, uploads } = await readPinpointRequest(request);
  const id = Number(body?.Id);
  if (!body || !Number.isInteger(id) || id <= 0) {
    return json({ error: "Een geldig pinpoint-ID is verplicht." }, 400);
  }

  const uploadError = validateUploads(uploads);
  if (uploadError) return json({ error: uploadError }, 400);

  const data: {
    Title?: string;
    HoverText?: string;
    Description?: string;
    Address?: string | null;
    latitude?: number;
    longitude?: number;
    courseId?: number;
    labelId?: number;
    archivedAt?: Date | null;
  } = {};
  const stringFields = [
    { field: "Title", maxLength: 191 },
    { field: "HoverText", maxLength: MAX_TEXT_LENGTH },
    { field: "Description", maxLength: MAX_TEXT_LENGTH },
  ] as const;
  for (const { field, maxLength } of stringFields) {
    if (body[field] !== undefined) {
      if (!isValidText(body[field], maxLength)) {
        return json(
          { error: "Naam en tekstvelden zijn verplicht en mogen niet te lang zijn." },
          400,
        );
      }
      data[field] = body[field].trim();
    }
  }
  if (body.Address !== undefined) {
    if (typeof body.Address !== "string" || body.Address.length > 255) {
      return json({ error: "Vul een geldig adres in." }, 400);
    }
    data.Address = body.Address.trim() || null;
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
    data.latitude = coordinateValue(body.latitude);
    data.longitude = coordinateValue(body.longitude);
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

  const hasUploads =
    uploads.hoverImage.length > 0 || uploads.mediaFiles.length > 0;
  if (Object.keys(data).length === 0 && !hasUploads) {
    return json({ error: "Er zijn geen wijzigingen opgegeven." }, 400);
  }

  const pinpoint = await prisma.$transaction(async (transaction) => {
    if (Object.keys(data).length > 0) {
      await transaction.pinPoints.update({ where: { id }, data });
    }
    await storeUploads(transaction, id, uploads, true);
    return { id };
  }, { timeout: 120_000 });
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
