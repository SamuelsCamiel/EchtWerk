
'use client';

import '../Styling/Backend.Navbar.css';
import { signOut } from 'next-auth/react';
import { usePathname, useRouter } from 'next/navigation';

const NAV_ITEMS = [
  {
    label: 'Pinpoints',
    href: '/admin/pinpoints',
    description: (
      <>
        Bekijk en beheer de <span>pinpoints</span> die op de kaart worden
        getoond.
      </>
    ),
  },
  {
    label: 'Filters',
    href: '/admin/opleidingen',
    description: (
      <>
        Beheer de beschikbare <span>filters</span> voor opleidingen en labels.
      </>
    ),
  },
  {
    label: 'Admin overview',
    href: '/admin/adminoverview',
    description: (
      <>
        Bekijk het <span>overzicht</span> van de verschillende onderdelen in de
        beheeromgeving.
      </>
    ),
  },
  {
    label: 'Archief',
    href: '/admin/pinpoints-archief',
    description: (
      <>
        Bekijk items die eerder zijn <span>gearchiveerd</span> en houd het
        archief overzichtelijk.
      </>
    ),
  },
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

              <p className="Backend_Navbar_Text">{item.description}</p>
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
