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
    { label: "Email", key: "email" },
    { label: "Rol", key: "role" },
  ];

  const accounts = await prisma.account.findMany({
    where: { archivedAt: { not: null } },
    select: {
      id: true,
      Username: true,
      Email: true,
      permissions: { select: { PermissionsDesc: true } },
    },
  });
  const data = accounts.map(({ id, Username, Email, permissions }) => ({
    id,
    name: Username,
    email: Email,
    role: permissions.PermissionsDesc,
  }));

  return (
    <main className="admin-layout">
      <BackendNavbar />

      <div className="admin-content">
        <CrudTable
          title="Admin archief"
          columns={columns}
          data={data}
          apiEndpoint="/api/auth/account"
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