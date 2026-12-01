
"use client";

import dynamic from "next/dynamic";

import { Frontend_Navbar } from "./components/Frontend-Navbar";
import { opleidingen, labels } from "./components/Frontend.Navbar.Data";

const MapView = dynamic(
  () => import("./components/Map"),
  {
    ssr: false,
    loading: () => (
      <div
        className="Map_Container"
        aria-label="Kaart wordt geladen"
        role="status"
      >
        Kaart laden...
      </div>
    ),
  }
);

export default function HomePage() {
  return (
    <main className="Home_Layout">
      <Frontend_Navbar
        opleidingen={opleidingen}
        labels={labels}
      />

      <MapView />

      <p className="Echtwerk_SiteLink">
        Stuur je eigen project via{" "}
        <a
          href="https://www.glr.nl/echtwerk"
          target="_blank"
          rel="noopener noreferrer"
        >
          www.glr.nl/echtwerk
        </a>
      </p>
    </main>
  );
}
