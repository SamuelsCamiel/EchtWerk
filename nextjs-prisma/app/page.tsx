"use client";

import { Frontend_Navbar } from "./components/Frontend-Navbar";
import dynamic from "next/dynamic";
import "./globals.css";
import { opleidingen, labels } from "./components/Frontend.Navbar.Data";

const MapView = dynamic(() => import("./components/Map"), {
  ssr: false,
  loading: () => <div className="Map_Container" />,
});

export default function App() {
  return (
    <main className="Home_Layout">
      <Frontend_Navbar opleidingen={opleidingen} labels={labels} />
      <MapView />
    </main>
  );
}