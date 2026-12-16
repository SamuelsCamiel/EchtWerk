import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { BackendNavbar } from "@/app/components/Backend-Navbar";
import CrudTable from "@/app/components/CrudTable";

export const instant = false;

export default async function Backend() {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    redirect("/");
  }

  if (session.user.role !== "Admin") {
    redirect("/");
  }

  // Temporary column definitions
  const columns = [
    { label: "Naam", key: "name" },
    { label: "Email", key: "email" },
    { label: "Wachtwoord", key: "wachtwoord"},
    { label: "Rol", key: "role" },
  ];

  // Temporary example data
  const data = [
    {
      id: 1,
      name: "Jan",
      email: "jan@test.nl",
      wachtwoord: '#fh6bnbr00weviwrb3nrf',
      role: "Admin",
    },
    {
      id: 2,
      name: "Piet",
      email: "piet@test.nl",
      wachtwoord : '&$#HTNjrhbe489*3',
      role: "Administrator",
    },
  ];

return (
  <main className="admin-layout">

    <BackendNavbar />

    <div className="admin-content">
      <CrudTable
        title="Admin Gebruikers"
        columns={columns}
        data={data}
      />
    </div>

  </main>
);
}
