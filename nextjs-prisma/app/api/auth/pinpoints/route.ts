import { prisma } from "@/lib/prisma"
 
export async function GET(request: Request) {
  const pinpoints = await prisma.pinPoints.findMany();
  return new Response(JSON.stringify(pinpoints), {
    status: 200,
    headers: { 'Content-Type': 'application/json' }
  });
}
 
export async function POST(request: Request) {
  // Parse the request body
  const body = await request.json();
  const {
    Title,
    Description,
    ShortDesc,
    CompName,
    StudentName,
    latitude,
    longitude,
    accountId,
    courseId,
    labelId,
  } = body;
 
  const newPinpoint = await prisma.pinPoints.create({
    data: {
      Title,
      Description,
      ShortDesc,
      CompName,
      StudentName,
      latitude,
      longitude,
      accountId,
      courseId,
      labelId,
    }
  });

  return new Response(JSON.stringify(newPinpoint), {
    status: 201,
    headers: { 'Content-Type': 'application/json' }
  });
}