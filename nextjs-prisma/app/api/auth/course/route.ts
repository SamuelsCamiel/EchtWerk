import { prisma } from "@/lib/prisma"
 
export async function GET(request: Request) {
  const course = await prisma.course.findMany();
  return new Response(JSON.stringify(course), {
    status: 200,
    headers: { 'Content-Type': 'application/json' }
  });
}
 
export async function POST(request: Request) {
  const body = await request.json();
  const {
  FilterColor,
  FilterName,
  archivedAt,
  createdAt,
  updatedAt,
  accountId,
  } = body;
 
  const newCourse = await prisma.course.create({
    data: {
  FilterColor,
  FilterName,
  archivedAt,
  createdAt,
  updatedAt,
  accountId,
    }
  });

  return new Response(JSON.stringify(newCourse), {
    status: 201,
    headers: { 'Content-Type': 'application/json' }
  });
}

export async function PUT(request: Request) {

  const body = await request.json();
  const {
  Id,
  FilterColor,
  FilterName,
  archivedAt,
  createdAt,
  updatedAt,
  } = body;


  const updateCourse = await prisma.course.update({
  where: { id: Number(Id) },
  data: {  
  FilterColor, 
  FilterName,
  archivedAt,
  createdAt,
  updatedAt,
    },
  });

}
