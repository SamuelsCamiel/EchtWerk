import { prisma } from "@/lib/prisma"
 
export async function GET(request: Request) {
  const pinpoints = await prisma.pinPoints.findMany();
  return new Response(JSON.stringify(pinpoints), {
    status: 200,
    headers: { 'Content-Type': 'application/json' }
  });
}
 
export async function POST(request: Request) {
  const body = await request.json();
  const {
  Title,
  Description,
  ShortDesc,
  CompName,
  StudentName,
  archivedAt,
  createdAt,
  updatedAt,
  accountId,
  courseId,
  labelId,
  } = body;
 
  const newPinpoints = await prisma.pinPoints.create({
    data: {
  Title,
  Description,
  ShortDesc,
  CompName,
  StudentName,
  archivedAt,
  createdAt,
  updatedAt,
  accountId,
  courseId,
  labelId,
    }
  });

  return new Response(JSON.stringify(newPinpoints), {
    status: 201,
    headers: { 'Content-Type': 'application/json' }
  });
}

export async function PUT(request: Request) {

  const body = await request.json();
  const {
  Id,
  Title,
  Description,
  ShortDesc,
  CompName,
  StudentName,
  archivedAt,
  createdAt,
  updatedAt,
  } = body;


  const updatepinpoints = await prisma.pinPoints.update({
  where: { id: Number(Id) },
  data: {  
  Id,
  Title,
  Description,
  ShortDesc,
  CompName,
  StudentName,
  archivedAt,
  createdAt,
  updatedAt,
    },
  });

}
