'use client';

import * as React from 'react';
import { useState } from 'react';
import '../Styling/Frontend.Navbar.css';
import '../../public/GLR_Echtwerk_Logo.png'

// The structure of the data received from the backend
export interface FilterItem {
  id: number | string;
  name: string;
  color: string;
}

// Props that can be supplied by the parent component
interface FrontendNavbarProps {
  opleidingen: FilterItem[];
  labels: FilterItem[];
}

export function Frontend_Navbar({
  opleidingen,
  labels,
}: FrontendNavbarProps) {

  // Active filter category
  const [activeTab, setActiveTab] = useState<'opleidingen' | 'labels'>('opleidingen');

  // Selected filters
  const [selectedOpleidingen, setSelectedOpleidingen] = useState<(number | string)[]>([]);
  const [selectedLabels, setSelectedLabels] = useState<(number | string)[]>([]);

  // Determine which data to display
  const currentFilters =
    activeTab === 'opleidingen' ? opleidingen : labels;

  const selectedFilters =
    activeTab === 'opleidingen' ? selectedOpleidingen : selectedLabels;

  // Handle checkbox selection
  const handleCheckboxChange = (id: number | string) => {
    if (activeTab === 'opleidingen') {
      setSelectedOpleidingen((previous) =>
        previous.includes(id)
          ? previous.filter((item) => item !== id)
          : [...previous, id]
      );
    } else {
      setSelectedLabels((previous) =>
        previous.includes(id)
          ? previous.filter((item) => item !== id)
          : [...previous, id]
      );
    }
  };

  // Reset all selected filters
  const resetFilters = () => {
    setSelectedOpleidingen([]);
    setSelectedLabels([]);
  };

  return (
    <div className="Frontend_Navbar_Body">

      {/* HEADER */}
      <header className="Frontend_Navbar_Header">

        <div className="Frontend_Navbar_TopImage">
          <img src="/GLR_Echtwerk_Logo.png" alt="GLR Echtwerk" />
        </div>

        <div className="Frontend_Navbar_TopText">
          <h1>
            Jouw <span>creatieve</span> toekomst begint hier!
            Kies je richting en ontdek welke plek bij jouw
            <span> talent </span>past.
          </h1>
        </div>

      </header>

      {/* FILTER SECTION */}
      <section className="Frontend_Navbar_Section">

        <h2>Filters:</h2>

        {/* FILTER TABS */}
        <div className="Frontend_Navbar_FilterTabs">

          <button
            className={activeTab === 'opleidingen' ? 'active' : ''}
            onClick={() => setActiveTab('opleidingen')}
            type="button"
          >
            Opleidingen
          </button>

          <span>•</span>

          <button
            className={activeTab === 'labels' ? 'active' : ''}
            onClick={() => setActiveTab('labels')}
            type="button"
          >
            Labels
          </button>

        </div>

        {/* DYNAMIC FILTER LIST */}
        <div className="Frontend_Navbar_FilterList">

          {currentFilters.map((filter) => (

            <label
              key={filter.id}
              className="Frontend_Navbar_FilterItem"
              style={{ '--filter-color': filter.color } as React.CSSProperties}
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

          ))}

          {currentFilters.length === 0 && (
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
          type="button">
          Inloggen →
        </button>

      </footer>

    </div>
  );
}

