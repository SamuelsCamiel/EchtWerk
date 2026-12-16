import { BackendNavbar } from "@/app/components/Backend-Navbar";
import CrudTable from "@/app/components/CrudTable";
import { prisma } from "@/lib/prisma";

export const instant = false;

export default async function Backend() {
  const columns = [
    { label: "Pinpoint", key: "title" },
    { label: "Omschrijving", key: "description" },
    { label: "Student", key: "student" },
    { label: "Opleiding", key: "course" },
    { label: "Label", key: "label" },
  ];

  const pinPoints = await prisma.pinPoints.findMany({
    where: { archivedAt: null },
    select: {
      id: true,
      Title: true,
      Description: true,
      StudentName: true,
      course: { select: { FilterName: true } },
      label: { select: { LabelName: true } },
    },
  });
  const data = pinPoints.map(
    ({ id, Title, Description, StudentName, course, label }) => ({
      id,
      title: Title,
      description: Description,
      student: StudentName,
      course: course.FilterName,
      label: label.LabelName,
    }),
  );

  return (
    <main className="admin-layout">

      <BackendNavbar />

      <div className="admin-content">
        <CrudTable
          title="Pinpoints"
          columns={columns}
          data={data}
          showAddButtons
        />
      </div>

    </main>
  );
}
