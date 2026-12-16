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
    where: { archivedAt: null },
    select: {
      id: true,
      Username: true,
      Email: true,
      permissionsId: true,
      permissions: { select: { PermissionsDesc: true } },
    },
  });
  const permissions = await prisma.permissions.findMany({
    select: { id: true, PermissionsDesc: true },
  });
  const data = accounts.map(({ id, Username, Email, permissionsId, permissions }) => ({
    id,
    name: Username,
    email: Email,
    permissionsId,
    role: permissions.PermissionsDesc,
  }));

  return (
    <main className="admin-layout">

      <BackendNavbar />

      <div className="admin-content">
        <CrudTable
          title="Accounts"
          columns={columns}
          data={data}
          apiEndpoint="/api/auth/account"
          apiFieldMap={{
            name: "Username",
            email: "Email",
            password: "Password",
          }}
          formFields={[
            { key: "name", label: "Naam", required: true },
            { key: "email", label: "Email", type: "email", required: true },
            { key: "password", label: "Wachtwoord", type: "password" },
            {
              key: "permissionsId",
              label: "Rol",
              type: "select",
              required: true,
              displayKey: "role",
              options: permissions.map(({ id, PermissionsDesc }) => ({
                value: id,
                label: PermissionsDesc,
              })),
            },
          ]}
          showAddButtons
        />
      </div>

    </main>
  );
}
