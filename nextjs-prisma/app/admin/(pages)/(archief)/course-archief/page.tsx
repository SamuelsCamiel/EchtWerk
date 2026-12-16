import { Suspense } from "react";
import { connection } from "next/server";
import { BackendNavbar } from "@/app/components/Backend-Navbar";
import CrudTable from "@/app/components/CrudTable";
import { prisma } from "@/lib/prisma";

export const instant = false;

export default function Backend() {
  return (
    <main className="admin-layout">
      <BackendNavbar />

      <div className="admin-content">
        <Suspense
          fallback={
            <div className="crud-container" role="status">
              Opleidingen laden...
            </div>
          }
        >
          <ArchivedCourses />
        </Suspense>
      </div>
    </main>
  );
}

async function ArchivedCourses() {
  await connection();

  const columns = [
    { label: "Naam", key: "name" },
    { label: "Kleur", key: "color" },
  ];

  const courses = await prisma.course.findMany({
    where: { archivedAt: { not: null } },
    select: { id: true, FilterName: true, FilterColor: true },
  });
  const data = courses.map(({ id, FilterName, FilterColor }) => ({
    id,
    name: FilterName,
    color: FilterColor,
  }));

  return (
    <CrudTable
      title="Opleidingen archief"
      columns={columns}
      data={data}
      apiEndpoint="/api/auth/course"
      actionMode="archive"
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
  );
}