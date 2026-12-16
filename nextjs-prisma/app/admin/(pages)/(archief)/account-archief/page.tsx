import { connection } from "next/server";
import { BackendNavbar } from "@/app/components/Backend-Navbar";
import CrudTable from "@/app/components/CrudTable";
import { prisma } from "@/lib/prisma";

export const instant = false;

export default async function Backend() {
  await connection();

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