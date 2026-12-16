import { BackendNavbar } from "@/app/components/Backend-Navbar";
import CrudTable from "@/app/components/CrudTable";

export const instant = false;

export default async function Backend() {
  // Kolommen
  const columns = [
    { label: "Naam", key: "name" },
    { label: "Email", key: "email" },
    { label: "Wachtwoord", key: "wachtwoord" },
    { label: "Rol", key: "role" },
  ];

  // Tijdelijke voorbeelddata
  const data = [
    {
      id: 1,
      name: "Jan",
      email: "jan@test.nl",
      wachtwoord: "********",
      role: "Admin",
    },
    {
      id: 2,
      name: "Piet",
      email: "piet@test.nl",
      wachtwoord: "********",
      role: "Administrator",
    },
  ];

  // Tijdelijke functies
  const handleRestore = (item: { id?: number | string }) => {
    console.log("Admin terugzetten:", item.id);
  };

  const handleDelete = (item: { id?: number | string }) => {
    console.log("Admin verwijderen:", item.id);
  };

  return (
    <main className="admin-layout">
      <BackendNavbar />

      <div className="admin-content">
        <CrudTable
          title="Admin archief"
          columns={columns}
          data={data}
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