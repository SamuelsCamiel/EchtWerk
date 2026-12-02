
"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useState } from "react";

import { Frontend_Navbar } from "./components/Frontend-Navbar";
import { opleidingen, labels } from "./components/Frontend.Navbar.Data";
import { translations, type Locale } from "./translations";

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
  const [locale, setLocale] = useState<Locale>("nl");
  const [zoom, setZoom] = useState(12);
  const messages = translations[locale];

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  return (
    <main className="Home_Layout">
      <Frontend_Navbar
        opleidingen={opleidingen}
        labels={labels}
        locale={locale}
        messages={messages}
      />

      <MapView onZoomChange={setZoom} />

      {zoom < 15 && (
        <div
          className="Language_Switcher"
          role="group"
          aria-label={messages.languageSwitcher}
        >
          <button
            type="button"
            className="Language_Switcher_Button"
            aria-pressed={locale === "nl"}
            onClick={() => setLocale("nl")}
          >
            <Image
              src="/flag-nl.svg"
              alt=""
              aria-hidden="true"
              width={30}
              height={20}
            />
            <span>NL</span>
          </button>
          <button
            type="button"
            className="Language_Switcher_Button"
            aria-pressed={locale === "en"}
            onClick={() => setLocale("en")}
          >
            <Image
              src="/flag-uk.svg"
              alt=""
              aria-hidden="true"
              width={30}
              height={20}
            />
            <span>ENG</span>
          </button>
        </div>
      )}
    </main>
  );
}
