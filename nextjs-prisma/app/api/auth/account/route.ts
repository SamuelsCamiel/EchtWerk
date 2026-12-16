import { prisma } from "@/lib/prisma"
 
export async function GET(request: Request) {
  const account = await prisma.account.findMany();
  return new Response(JSON.stringify(account), {
    status: 200,
    headers: { 'Content-Type': 'application/json' }
  });
}
 
export async function POST(request: Request) {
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

export async function PUT(request: Request) {

  const body = await request.json();
  const {
  Id,
  Username,
  Email,
  Password,
  permissionsId,
  archivedAt,
  } = body;


  const updateAccount = await prisma.account.update({
  where: { id: Number(Id) },
  data: {  
  Username, 
  Email,
  Password,
  permissionsId, 
  archivedAt,
    },
  });

}


export async function DELETE(request: Request) {

  const body = await request.json();
  const {
  Id,
  } = body;
const deleteAccount = await prisma.account.delete({
  where: {
    id: Number(Id),
  },
});

}