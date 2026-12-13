
"use client";

import { useState } from "react";
import "../Styling/Frontend.Navbar.css";
import { LoginModal } from "./Login-Modal";

// Filter data received from the backend
export interface FilterItem {
  id: number | string;
  name: string;
  color: string;
}

// Component props
interface FrontendNavbarProps {
  opleidingen: FilterItem[];
  labels: FilterItem[];
}

type FilterTab = "opleidingen" | "labels";

export function Frontend_Navbar({
  opleidingen,
  labels,
}: FrontendNavbarProps) {
  // Active filter tab
  const [activeTab, setActiveTab] = useState<FilterTab>("opleidingen");

  // Selected filters
  const [selectedOpleidingen, setSelectedOpleidingen] = useState<
    (number | string)[]
  >([]);

  const [selectedLabels, setSelectedLabels] = useState<(number | string)[]>([]);

  // Login modal
  const [isLoginOpen, setIsLoginOpen] = useState(false);

  // Get the active filters and their selections
  const isOpleidingen = activeTab === "opleidingen";

  const currentFilters = isOpleidingen ? opleidingen : labels;

  const selectedFilters = isOpleidingen ? selectedOpleidingen : selectedLabels;

  // Toggle filter selection
  const handleCheckboxChange = (id: number | string) => {
    const updateSelection = (previous: (number | string)[]) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id];

    if (isOpleidingen) {
      setSelectedOpleidingen(updateSelection);
    } else {
      setSelectedLabels(updateSelection);
    }
  };

  // Reset all filters
  const resetFilters = () => {
    setSelectedOpleidingen([]);
    setSelectedLabels([]);
  };

  return (
    <>
      <div className="Frontend_Navbar_Body">
        {/* HEADER */}
        <header className="Frontend_Navbar_Header">
          <div className="Frontend_Navbar_TopImage">
            <img src="/GLR_Echtwerk_Logo.png" alt="GLR Echtwerk" />
          </div>

          <div className="Frontend_Navbar_TopText">
            <h1>
              Jouw <span>creatieve</span> toekomst begint hier! Kies je richting
              en ontdek welke plek bij jouw
              <span> talent </span>past.
            </h1>
          </div>
        </header>

        {/* FILTER SECTION */}
        <section className="Frontend_Navbar_Section">
          <h2>Filters:</h2>

          {/* FILTER TABS */}
          <div
            className="Frontend_Navbar_FilterTabs"
            role="tablist"
            aria-label="Filtercategorie"
          >
            <button
              id="tab-opleidingen"
              className={isOpleidingen ? "active" : ""}
              role="tab"
              aria-selected={isOpleidingen}
              aria-controls="filter-list"
              onClick={() => setActiveTab("opleidingen")}
              type="button"
            >
              Opleidingen
            </button>

            <span aria-hidden="true">•</span>

            <button
              id="tab-labels"
              className={!isOpleidingen ? "active" : ""}
              role="tab"
              aria-selected={!isOpleidingen}
              aria-controls="filter-list"
              onClick={() => setActiveTab("labels")}
              type="button"
            >
              Labels
            </button>
          </div>

          {/* FILTER LIST */}
          <div
            className="Frontend_Navbar_FilterList"
            id="filter-list"
            role="tabpanel"
            aria-labelledby={`tab-${activeTab}`}
          >
            {currentFilters.length > 0 ? (
              currentFilters.map((filter) => (
                <label
                  key={filter.id}
                  className="Frontend_Navbar_FilterItem"
                  style={
                    {
                      "--filter-color": filter.color,
                    } as React.CSSProperties
                  }
                >
                  <input
                    type="checkbox"
                    checked={selectedFilters.includes(filter.id)}
                    onChange={() => handleCheckboxChange(filter.id)}
                  />

                  <span className="Frontend_Navbar_FilterName">
                    {filter.name}
                  </span>
                </label>
              ))
            ) : (
              <p className="Frontend_Navbar_Empty">
                Geen filters beschikbaar.
              </p>
            )}
          </div>

          {/* RESET BUTTON */}
          <button
            className="Frontend_Navbar_Reset"
            onClick={resetFilters}
            type="button"
          >
            Reset filters
          </button>
        </section>

        {/* FOOTER */}
        <footer className="Frontend_Navbar_Footer">
          <button
            className="Frontend_Navbar_Login"
            onClick={() => setIsLoginOpen(true)}
            type="button"
          >
            Inloggen →
          </button>
        </footer>
      </div>

      {/* LOGIN MODAL */}
      <LoginModal
        isOpen={isLoginOpen}
        onClose={() => setIsLoginOpen(false)}
      />
    </>
  );
}
