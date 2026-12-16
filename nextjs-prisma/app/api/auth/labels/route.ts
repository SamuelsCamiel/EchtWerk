import { prisma } from "@/lib/prisma"
 
export async function GET(request: Request) {
  const label = await prisma.label.findMany();
  return new Response(JSON.stringify(label), {
    status: 200,
    headers: { 'Content-Type': 'application/json' }
  });
}
 
export async function POST(request: Request) {
  // Parse the request body
  const body = await request.json();
  const {
  LabelColor,
  LabelName,
  accountId
  } = body;
 
  const newLabel = await prisma.label.create({
    data: {
  LabelColor,
  LabelName,
  accountId,
    }
  });

  return new Response(JSON.stringify(newLabel), {
    status: 201,
    headers: { 'Content-Type': 'application/json' }
  });
}