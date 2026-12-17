
'use client';

import { useEffect, useState } from 'react';
import '../Styling/Backend.Navbar.css';
import { signOut } from 'next-auth/react';
import { usePathname, useRouter } from 'next/navigation';
import { ADMINISTRATOR_PERMISSION_ID } from '@/lib/permissions';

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
    href: '/admin/course',
    description: (
      <>
        Beheer de beschikbare <span>filters</span> voor opleidingen en labels.
      </>
    ),
  },
  {
    label: 'Admin overview',
    href: '/admin/account',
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
  const [permissionsId, setPermissionsId] = useState<number | null>(null);

  useEffect(() => {
    let active = true;

    const loadSession = async () => {
      try {
        const response = await fetch('/api/auth/session', {
          cache: 'no-store',
        });
        if (!response.ok) {
          throw new Error(`Sessie ophalen mislukt (${response.status}).`);
        }

        const session: unknown = await response.json();
        if (
          typeof session !== 'object' ||
          session === null ||
          !('user' in session) ||
          typeof session.user !== 'object' ||
          session.user === null ||
          !('permissionsId' in session.user) ||
          typeof session.user.permissionsId !== 'number'
        ) {
          return;
        }

        if (active) {
          setPermissionsId(session.user.permissionsId);
        }
      } catch (error) {
        console.error('Sessie ophalen voor backendnavigatie mislukt:', error);
      }
    };

    void loadSession();
    return () => {
      active = false;
    };
  }, []);

  const visibleNavItems =
    permissionsId === ADMINISTRATOR_PERMISSION_ID
      ? NAV_ITEMS
      : NAV_ITEMS.filter((item) => item.href !== '/admin/account');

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
        {visibleNavItems.map((item) => {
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
