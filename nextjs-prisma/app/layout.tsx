
import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

const nimbusSans = localFont({
  src: [
    { path: "./fonts/nimbus-sans-regular.otf", weight: "400" },
    { path: "./fonts/nimbus-sans-bold.otf", weight: "700" },
  ],
  variable: "--font-nimbus-sans",
  display: "swap",
});

const sequelBlack = localFont({
  src: "./fonts/sequel100-black-105.ttf",
  variable: "--font-sequel-black",
  weight: "900",
  display: "swap",
});

// ========================================
// PAGE METADATA
// ========================================

export const metadata: Metadata = {
  title: "GLR EchtWerk",
  description:
    "Ontdek jouw creatieve toekomst. Kies je richting en ontdek welke plek bij jouw talent past.",
};

// ========================================
// ROOT LAYOUT
// ========================================

interface RootLayoutProps {
  children: React.ReactNode;
}

export default function RootLayout({
  children,
}: RootLayoutProps) {
  return (
    <html
      lang="nl"
      className={`${nimbusSans.variable} ${sequelBlack.variable}`}
    >
      <head>
        {/* Optimize connection to the MapLibre tile server */}
        <link
          rel="preconnect"
          href="https://tiles.versatiles.org"
          crossOrigin="anonymous"
        />

        <link
          rel="dns-prefetch"
          href="https://tiles.versatiles.org"
        />
      </head>

      <body className="min-h-screen antialiased">
        {children}
      </body>
    </html>
  );
}
