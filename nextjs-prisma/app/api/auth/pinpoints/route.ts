import { prisma } from "@/lib/prisma";
import { isNonEmptyString, json, readBody, requireAdmin } from "@/lib/api-auth";

// Public: the map needs to read pinpoints
export async function GET() {
  const pinpoints = await prisma.pinPoints.findMany();
  return json(pinpoints);
}

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  const body = await readBody(request);
  if (!body) return json({ error: "Ongeldige JSON" }, 400);

  const {
    Title,
    Description,
    ShortDesc,
    CompName,
    StudentName,
    accountId,
    courseId,
    labelId,
  } = body;

  if (
    !isNonEmptyString(Title) ||
    !isNonEmptyString(Description) ||
    !isNonEmptyString(ShortDesc) ||
    !isNonEmptyString(CompName) ||
    !isNonEmptyString(StudentName) ||
    !Number.isInteger(courseId) ||
    !Number.isInteger(labelId)
  ) {
    return json(
      {
        error:
          "Title, Description, ShortDesc, CompName, StudentName, courseId en labelId zijn verplicht",
      },
      400
    );
  }

  try {
    const newPinpoint = await prisma.pinPoints.create({
      data: {
        Title: Title.trim(),
        Description: Description.trim(),
        ShortDesc: ShortDesc.trim(),
        CompName: CompName.trim(),
        StudentName: StudentName.trim(),
        // Defaults to the logged-in admin when no accountId is given
        accountId: Number.isInteger(accountId)
          ? (accountId as number)
          : Number(auth.session.user.id),
        courseId: courseId as number,
        labelId: labelId as number,
      },
    });

    return json(newPinpoint, 201);
  } catch (error) {
    console.error("Error creating pinpoint:", error);
    return json({ error: "Pinpoint aanmaken mislukt" }, 500);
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