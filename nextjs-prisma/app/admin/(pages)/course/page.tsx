import { connection } from "next/server";
import { BackendNavbar } from "@/app/components/Backend-Navbar";
import CrudTable from "@/app/components/CrudTable";
import { prisma } from "@/lib/prisma";

export const instant = false;

export default async function Backend() {
  await connection();

  const columns = [
    { label: "Naam", key: "name" },
    { label: "Kleur", key: "color" },
  ];

  const courses = await prisma.course.findMany({
    where: { archivedAt: null },
    select: { id: true, FilterName: true, FilterColor: true },
  });
  const data = courses.map(({ id, FilterName, FilterColor }) => ({
    id,
    name: FilterName,
    color: FilterColor,
  }));

  return (
    <main className="admin-layout">

      <BackendNavbar />

      <div className="admin-content">
        <CrudTable
          title="Opleidingen"
          columns={columns}
          data={data}
          apiEndpoint="/api/auth/course"
          apiFieldMap={{ name: "FilterName", color: "FilterColor" }}
          formFields={[
            { key: "name", label: "Naam", required: true },
            { key: "color", label: "Kleur", type: "color", required: true },
          ]}
          showAddButtons
          navigationLinks={[
            {
              label: "Opleidingen",
              href: "/admin/course",
            },
            {
              label: "Labels",
              href: "/admin/label",
            },
          ]}
        />
      </div>

    </main>
  );
}
