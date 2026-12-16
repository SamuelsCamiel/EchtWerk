import { prisma } from "@/lib/prisma"
 
export async function GET(request: Request) {
  const label = await prisma.label.findMany();
  return new Response(JSON.stringify(label), {
    status: 200,
    headers: { 'Content-Type': 'application/json' }
  });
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
  labelColor,
  labelName,
  archivedAt,
  createdAt,
  updatedAt,
  } = body;


  const updatelabels = await prisma.label.update({
  where: { id: Number(Id) },
  data: {  
  labelColor, 
  labelName,
  archivedAt,
  createdAt,
  updatedAt,
    },
  });

}
