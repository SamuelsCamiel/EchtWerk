import { prisma } from "@/lib/prisma";
import { isNonEmptyString, json, readBody, requireAdmin } from "@/lib/api-auth";

// Public: the frontend filters need to read courses
export async function GET() {
  const courses = await prisma.course.findMany();
  return json(courses);
}

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  const body = await readBody(request);
  if (!body) return json({ error: "Ongeldige JSON" }, 400);

  const { FilterColor, FilterName } = body;

  if (!isNonEmptyString(FilterColor) || !isNonEmptyString(FilterName)) {
    return json({ error: "FilterColor en FilterName zijn verplicht" }, 400);
  }

  try {
    const newCourse = await prisma.course.create({
      data: {
        FilterColor: FilterColor.trim(),
        FilterName: FilterName.trim(),
        // Taken from the session, not from the request body
        accountId: Number(auth.session.user.id),
      },
    });

    return json(newCourse, 201);
  } catch (error) {
    console.error("Error creating course:", error);
    return json({ error: "Opleiding aanmaken mislukt" }, 500);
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