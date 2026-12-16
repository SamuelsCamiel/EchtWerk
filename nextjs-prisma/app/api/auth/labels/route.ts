import { prisma } from "@/lib/prisma"
 
export async function GET() {
  const labels = await prisma.label.findMany({
    where: { archivedAt: null },
    select: { id: true, LabelName: true, LabelColor: true },
    orderBy: { LabelName: "asc" },
  });
  return Response.json(labels);
}
 
export async function POST(request: Request) {
  const body = await request.json();
  const {
  LabelColor,
  LabelName,
  archivedAt,
  accountId,
  createdAt,
  updatedAt,
  } = body;
 
  const newLabel = await prisma.label.create({
    data: {
    LabelColor,
    LabelName,
  archivedAt,
  accountId,
  createdAt,
  updatedAt,
    }
  });

  return new Response(JSON.stringify(newLabel), {
    status: 201,
    headers: { 'Content-Type': 'application/json' }
  });
}

export async function PUT(request: Request) {

  const body = await request.json();
  const {
  Id,
  LabelColor,
  LabelName,
  archivedAt,
  createdAt,
  updatedAt,
  } = body;


  const updatedLabels = await prisma.label.update({
    where: { id: Number(Id) },
    data: {
      LabelColor,
      LabelName,
      archivedAt,
      createdAt,
      updatedAt,
    },
  });

  return Response.json(updatedLabels);
}
