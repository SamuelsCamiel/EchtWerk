import { json } from "@/lib/api-auth";
import { prisma } from "@/lib/prisma";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id: rawId } = await params;
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) {
    return json({ error: "Ongeldig media-ID." }, 400);
  }

  const media = await prisma.pinpointMedia.findFirst({
    where: {
      id,
      pinpoint: {
        is: {
          archivedAt: null,
          course: { is: { archivedAt: null } },
          label: { is: { archivedAt: null } },
        },
      },
    },
    select: {
      data: true,
      fileSize: true,
      mimeType: true,
      chunks: {
        select: { sequence: true, data: true },
        orderBy: { sequence: "asc" },
      },
    },
  });
  if (!media) return json({ error: "Media niet gevonden." }, 404);

  let bytes = new Uint8Array(media.data);
  if (bytes.length === 0) {
    const chunkSize = media.chunks.reduce(
      (total, chunk) => total + chunk.data.byteLength,
      0,
    );
    if (chunkSize !== media.fileSize) {
      return json({ error: "Het mediabestand is onvolledig opgeslagen." }, 500);
    }

    bytes = new Uint8Array(chunkSize);
    let offset = 0;
    for (const chunk of media.chunks) {
      bytes.set(chunk.data, offset);
      offset += chunk.data.byteLength;
    }
  } else if (bytes.length !== media.fileSize) {
    return json({ error: "Het mediabestand is onvolledig opgeslagen." }, 500);
  }

  return new Response(bytes, {
    headers: {
      "Content-Type": media.mimeType,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
