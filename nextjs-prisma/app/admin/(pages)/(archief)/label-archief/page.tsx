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
    { label: "Naam", key: "name" },
    { label: "Kleur", key: "color" },
  ];

  const labels = await prisma.label.findMany({
    where: { archivedAt: { not: null } },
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
          title="Labels archief"
          columns={columns}
          data={data}
          apiEndpoint="/api/auth/label"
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