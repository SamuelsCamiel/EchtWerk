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

  const labels = await prisma.label.findMany({
    where: { archivedAt: null },
    select: { id: true, LabelName: true, LabelColor: true },
  });
  const data = labels.map(({ id, LabelName, LabelColor }) => ({
    id,
    name: LabelName,
    color: LabelColor,
  }));

  return (
    <main className="admin-layout">

      <BackendNavbar />

      <div className="admin-content">
        <CrudTable
          title="Labels"
          columns={columns}
          data={data}
          apiEndpoint="/api/auth/label"
          apiFieldMap={{ name: "LabelName", color: "LabelColor" }}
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
