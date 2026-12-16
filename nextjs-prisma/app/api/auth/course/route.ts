import { prisma } from "@/lib/prisma"
 
export async function GET(request: Request) {
  const course = await prisma.course.findMany();
  return new Response(JSON.stringify(course), {
    status: 200,
    headers: { 'Content-Type': 'application/json' }
  });
}
 
export async function POST(request: Request) {
  // Parse the request body
  const body = await request.json();
  const {
  FilterColor,
  FilterName,
  accountId
  } = body;
 
  const newCourse = await prisma.course.create({
    data: {
  FilterColor,
  FilterName,
  accountId,
    }
  });

  return new Response(JSON.stringify(newCourse), {
    status: 201,
    headers: { 'Content-Type': 'application/json' }
  });
}