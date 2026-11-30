
import type { Metadata } from "next";
import "./globals.css";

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
    <html lang="nl">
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
