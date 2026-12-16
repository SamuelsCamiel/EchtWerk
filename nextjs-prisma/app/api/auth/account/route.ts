import { prisma } from "@/lib/prisma"
 
export async function GET(request: Request) {
  const account = await prisma.account.findMany();
  return new Response(JSON.stringify(account), {
    status: 200,
    headers: { 'Content-Type': 'application/json' }
  });
}
 
export async function POST(request: Request) {
  // Parse the request body
  const body = await request.json();
  const {
  Username,
  Email,
  Password,
  permissionsId,
  } = body;
 
  const newAccount = await prisma.account.create({
    data: {
  Username,
  Email,
  Password,
  permissionsId,
    }
  });

  return new Response(JSON.stringify(newAccount), {
    status: 201,
    headers: { 'Content-Type': 'application/json' }
  });
}