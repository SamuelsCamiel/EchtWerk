import { BackendNavbar } from "@/app/components/Backend-Navbar";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="admin-layout">
      <BackendNavbar />

      <main className="admin-content">
        {children}
      </main>
    </div>
  );
}
