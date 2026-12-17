import { connection } from "next/server";
import { getServerSession } from "next-auth";
import { BackendNavbar } from "@/app/components/Backend-Navbar";
import CrudTable from "@/app/components/CrudTable";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ADMINISTRATOR_PERMISSION_ID } from "@/lib/permissions";

export const instant = false;

export default async function Backend() {
  await connection();

  const session = await getServerSession(authOptions);
  const columns = [
    { label: "Pinpoint", key: "title" },
    { label: "Omschrijving", key: "description" },
    { label: "Student", key: "student" },
    { label: "Opleiding", key: "course" },
    { label: "Label", key: "label" },
  ];

  const pinPoints = await prisma.pinPoints.findMany({
    where: { archivedAt: { not: null } },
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
          title="Pinpoints archief"
          columns={columns}
          data={data}
          apiEndpoint="/api/auth/pinpoints"
          actionMode="archive"
          showDeleteButton={
            session?.user.permissionsId === ADMINISTRATOR_PERMISSION_ID
          }
          navigationLinks={[
            {
              label: "Pinpoints",
              href: "/admin/pinpoints-archief",
            },
            {
              label: "Opleidingen",
              href: "/admin/course-archief",
            },
            {
              label: "Labels",
              href: "/admin/label-archief",
            },
            {
              label: "Admins",
              href: "/admin/account-archief",
            },
            {
              label: "Logboek",
              href: "",
            },
          ]}
        />
      </div>
    </main>
  );
}