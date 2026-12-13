'use client';

import '../Styling/Backend.Navbar.css';
import { signOut } from "next-auth/react";

const NAV_ITEMS = [
  { label: 'Pinpoints' },
  { label: 'Filters' },
  { label: 'Admin overview' },
  { label: 'Archief' },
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
            <p className="Backend_Navbar_Text">
              Jouw <span>creatieve</span> toekomst begint hier! Kies je
              richting en ontdek welke plek bij jouw <span>talent</span> past.
            </p>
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