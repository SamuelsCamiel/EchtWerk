
'use client';

import '../Styling/Backend.Navbar.css';
import { signOut } from 'next-auth/react';
import { usePathname, useRouter } from 'next/navigation';

const NAV_ITEMS = [
  { label: 'Pinpoints', href: '/admin/pinpoints' },
  { label: 'Filters', href: '/admin/opleidingen' },
  { label: 'Admin overview', href: '/admin/adminoverview' },
  { label: 'Archief', href: '/admin/archief/pinpoints' },
];

export function BackendNavbar() {
  const pathname = usePathname();
  const router = useRouter();

  return (
    <div className="Backend_Navbar_Body">

      {/* HEADER */}
      <header className="Backend_Navbar_Header">
        <div className="Backend_Navbar_TopImage">
          <img src="/GLR_Echtwerk_Logo.png" alt="GLR Echtwerk" />
        </div>
      </header>

      {/* NAV SECTION */}
      <section className="Backend_Navbar_Section">
        {NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href;

          return (
            <div className="Backend_Navbar_Item" key={item.label}>
              <button
                type="button"
                onClick={() => router.push(item.href)}
                className={`Backend_Navbar_Button ${
                  isActive ? 'active' : ''
                }`}
              >
                {item.label}
              </button>

              <p className="Backend_Navbar_Text">
                Jouw <span>creatieve</span> toekomst begint hier! Kies je
                richting en ontdek welke plek bij jouw <span>talent</span> past.
              </p>
            </div>
          );
        })}
      </section>

      {/* FOOTER */}
      <footer className="Backend_Navbar_Footer">
        <button
          type="button"
          onClick={() => signOut({ callbackUrl: '/' })}
          className="Backend_Navbar_Logout"
        >
          Uitloggen →
        </button>
      </footer>

    </div>
  );
}
