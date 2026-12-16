'use client';

import '../Styling/Backend.Navbar.css';
import { signOut } from "next-auth/react";

const NAV_ITEMS = [
  {
    label: 'Pinpoints',
    description: (
      <>
        Bekijk en beheer de <span>pinpoints</span> die op de kaart worden
        getoond.
      </>
    ),
  },
  {
    label: 'Filters',
    description: (
      <>
        Beheer de beschikbare <span>filters</span> voor opleidingen en labels.
      </>
    ),
  },
  {
    label: 'Admin overview',
    description: (
      <>
        Bekijk het <span>overzicht</span> van de verschillende onderdelen in de
        beheeromgeving.
      </>
    ),
  },
  {
    label: 'Archief',
    description: (
      <>
        Bekijk items die eerder zijn <span>gearchiveerd</span> en houd het
        archief overzichtelijk.
      </>
    ),
  },
];

export function BackendNavbar() {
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
        {NAV_ITEMS.map((item) => (
          <div className="Backend_Navbar_Item" key={item.label}>
            <button type="button" className="Backend_Navbar_Button">
              {item.label}
            </button>
            <p className="Backend_Navbar_Text">{item.description}</p>
          </div>
        ))}
      </section>

      {/* FOOTER */}
      <footer className="Backend_Navbar_Footer">
        <button
          type="button"
          onClick={() => signOut({ callbackUrl: "/" })}
          className="Backend_Navbar_Logout"
        >
          Uitloggen →
        </button>
      </footer>

    </div>
  );
}