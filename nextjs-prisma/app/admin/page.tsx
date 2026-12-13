
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { BackendNavbar } from "@/app/components/Backend-Navbar";

export const instant = false;

export default async function Backend() {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    redirect("/");
  }

  if (session.user.role !== "Admin") {
    redirect("/");
  }

  return (
    <main>
      <div className="Navbar">
        <BackendNavbar />
      </div>
    </main>
  );
}
