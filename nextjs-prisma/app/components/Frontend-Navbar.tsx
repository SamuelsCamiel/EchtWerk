
"use client";

import { useEffect, useState, type CSSProperties } from "react";
import "../Styling/Frontend.Navbar.css";
import type { Translations } from "../translations";
import { LoginModal } from "./Login-Modal";

// Filter data received from the backend
export interface FilterItem {
  id: number | string;
  name: string;
  color: string;
}

// Component props
interface FrontendNavbarProps {
  messages: Translations;
  isMenuOpen: boolean;
  onMenuOpenChange: (isOpen: boolean) => void;
  onFilterSelectionChange: (hasSelectedFilters: boolean) => void;
  onResetAll: () => void;
}

type FilterTab = "opleidingen" | "labels";

interface CourseFilterRecord {
  id: number;
  FilterName: string;
  FilterColor: string;
}

interface LabelFilterRecord {
  id: number;
  LabelName: string;
  LabelColor: string;
}

function isCourseFilterResponse(value: unknown): value is CourseFilterRecord[] {
  return (
    Array.isArray(value) &&
    value.every(
      (item) =>
        typeof item === "object" &&
        item !== null &&
        "id" in item &&
        typeof item.id === "number" &&
        "FilterName" in item &&
        typeof item.FilterName === "string" &&
        "FilterColor" in item &&
        typeof item.FilterColor === "string",
    )
  );
}

function isLabelFilterResponse(value: unknown): value is LabelFilterRecord[] {
  return (
    Array.isArray(value) &&
    value.every(
      (item) =>
        typeof item === "object" &&
        item !== null &&
        "id" in item &&
        typeof item.id === "number" &&
        "LabelName" in item &&
        typeof item.LabelName === "string" &&
        "LabelColor" in item &&
        typeof item.LabelColor === "string",
    )
  );
}

export function Frontend_Navbar({
  messages,
  isMenuOpen,
  onMenuOpenChange,
  onFilterSelectionChange,
  onResetAll,
}: FrontendNavbarProps) {
  const [opleidingen, setOpleidingen] = useState<FilterItem[]>([]);
  const [labels, setLabels] = useState<FilterItem[]>([]);
  const [isLoadingFilters, setIsLoadingFilters] = useState(true);
  const [filterLoadError, setFilterLoadError] = useState<string | null>(null);
  const [activeTab, setActiveTab] =
    useState<FilterTab>("opleidingen");

  const [selectedOpleidingen, setSelectedOpleidingen] =
    useState<(number | string)[]>([]);

  const [selectedLabels, setSelectedLabels] =
    useState<(number | string)[]>([]);

  // Login modal
  const [isLoginOpen, setIsLoginOpen] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const loadFilters = async () => {
      try {
        const [coursesResponse, labelsResponse] = await Promise.all([
          fetch("/api/auth/course"),
          fetch("/api/auth/labels"),
        ]);
        if (!coursesResponse.ok || !labelsResponse.ok) {
          const failedResponse = !coursesResponse.ok
            ? coursesResponse
            : labelsResponse;
          throw new Error(`Filters laden is mislukt (${failedResponse.status}).`);
        }

        const [coursesData, labelsData]: [unknown, unknown] = await Promise.all([
          coursesResponse.json(),
          labelsResponse.json(),
        ]);
        if (
          !isCourseFilterResponse(coursesData) ||
          !isLabelFilterResponse(labelsData)
        ) {
          throw new Error("De server heeft ongeldige filtergegevens teruggegeven.");
        }

        if (isMounted) {
          setOpleidingen(
            coursesData.map(({ id, FilterName, FilterColor }) => ({
              id,
              name: FilterName,
              color: FilterColor,
            })),
          );
          setLabels(
            labelsData.map(({ id, LabelName, LabelColor }) => ({
              id,
              name: LabelName,
              color: LabelColor,
            })),
          );
          setFilterLoadError(null);
        }
      } catch (error) {
        if (isMounted) {
          setFilterLoadError(
            error instanceof Error
              ? error.message
              : "Opleidingen en labels konden niet worden geladen.",
          );
        }
      } finally {
        if (isMounted) {
          setIsLoadingFilters(false);
        }
      }
    };

    void loadFilters();
    return () => {
      isMounted = false;
    };
  }, []);

  const isOpleidingen = activeTab === "opleidingen";

  const currentFilters = isOpleidingen ? opleidingen : labels;

  const selectedFilters = isOpleidingen
    ? selectedOpleidingen
    : selectedLabels;

  // Toggle filter selection
  const handleCheckboxChange = (id: number | string) => {
    const updateSelection = (previous: (number | string)[]) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id];

    if (isOpleidingen) {
      const nextSelection = updateSelection(selectedOpleidingen);
      setSelectedOpleidingen(nextSelection);
      onFilterSelectionChange(
        nextSelection.length > 0 || selectedLabels.length > 0
      );
    } else {
      const nextSelection = updateSelection(selectedLabels);
      setSelectedLabels(nextSelection);
      onFilterSelectionChange(
        nextSelection.length > 0 || selectedOpleidingen.length > 0
      );
    }
  };

  // Reset all filters
  const resetFilters = () => {
    setSelectedOpleidingen([]);
    setSelectedLabels([]);
    onFilterSelectionChange(false);
  };

  return (
    <>
      <div className="Frontend_Navbar_MobileLogo">
        <img src="/GLR_Echtwerk_Logo.png" alt={messages.logoAlt} />
      </div>

      <button
        type="button"
        className={`Frontend_Navbar_MenuToggle${isMenuOpen ? " is-open" : ""}`}
        aria-controls="frontend-navigation"
        aria-expanded={isMenuOpen}
        aria-label={isMenuOpen ? 'Menu sluiten' : 'Menu openen'}
        onClick={() => onMenuOpenChange(!isMenuOpen)}
      >
        <span />
        <span />
        <span />
      </button>

      {isMenuOpen && (
        <button
          type="button"
          className="Frontend_Navbar_Backdrop"
          aria-label="Menu sluiten"
          onClick={() => onMenuOpenChange(false)}
        />
      )}

      <div
        className={`Frontend_Navbar_Body${isMenuOpen ? " is-open" : ""}`}
        id="frontend-navigation"
      >

        {/* HEADER */}
        <header className="Frontend_Navbar_Header">
          <div className="Frontend_Navbar_TopImage">
            <img
              src="/GLR_Echtwerk_Logo.png"
              alt={messages.logoAlt}
            />
          </div>

          <div className="Frontend_Navbar_TopText">
            <h1>
              <span className="Frontend_Navbar_IntroOpening">
                {messages.introStart}{" "}
                <span className="Frontend_Navbar_IntroHighlight">
                  {messages.introHighlight}
                </span>
                {messages.introMiddle}
              </span>
              <span className="Frontend_Navbar_IntroContinuation">
                {messages.introDirection}{" "}
                <span className="Frontend_Navbar_IntroTalent">
                  {messages.introTalent}
                </span>
                {messages.introEnd}
              </span>
            </h1>
          </div>
        </header>

        {/* FILTER SECTION */}
        <section className="Frontend_Navbar_Section">
          <h2>{messages.filtersHeading}</h2>

          {/* FILTER TABS */}
          <div
            className="Frontend_Navbar_FilterTabs"
            role="tablist"
            aria-label={messages.filterCategories}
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
              {messages.courses}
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
              {messages.labels}
            </button>
          </div>

          {/* FILTER LIST */}
          <div
            className="Frontend_Navbar_FilterList"
            id="filter-list"
            role="tabpanel"
            aria-labelledby={`tab-${activeTab}`}
          >
            {filterLoadError ? (
              <p className="Frontend_Navbar_Empty" role="alert">
                {filterLoadError}
              </p>
            ) : isLoadingFilters ? (
              <p className="Frontend_Navbar_Empty" role="status">
                Filters laden...
              </p>
            ) : currentFilters.length > 0 ? (
              currentFilters.map((filter) => (
                <label
                  key={filter.id}
                  className="Frontend_Navbar_FilterItem"
                  style={
                    {
                      "--filter-color": filter.color,
                    } as CSSProperties
                  }
                >
                  <input
                    type="checkbox"
                    checked={selectedFilters.includes(filter.id)}
                    onChange={() =>
                      handleCheckboxChange(filter.id)
                    }
                  />

                  <span className="Frontend_Navbar_FilterName">
                    {filter.name}
                  </span>
                </label>
              ))
            ) : (
              <p className="Frontend_Navbar_Empty">
                {messages.noFilters}
              </p>
            )}
          </div>

          {/* RESET BUTTON */}
          <div className="Frontend_Navbar_ResetButtons">
            <button
              className="Frontend_Navbar_Reset"
              onClick={resetFilters}
              type="button"
            >
              {messages.resetFilters}
            </button>
            <button
              className="Frontend_Navbar_Reset Frontend_Navbar_ResetAll"
              onClick={onResetAll}
              type="button"
            >
              {messages.resetMapAndFilters}
            </button>
          </div>
        </section>

        {/* FOOTER */}
        <footer className="Frontend_Navbar_Footer">
          <button
            className="Frontend_Navbar_Login"
            onClick={() => setIsLoginOpen(true)}
            type="button"
          >
            {messages.login}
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
