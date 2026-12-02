export type Locale = "nl" | "en";

export interface Translations {
  logoAlt: string;
  introStart: string;
  introHighlight: string;
  introMiddle: string;
  introTalent: string;
  introEnd: string;
  filtersHeading: string;
  filterCategories: string;
  courses: string;
  labels: string;
  noFilters: string;
  resetFilters: string;
  login: string;
  languageSwitcher: string;
}

export const translations: Record<Locale, Translations> = {
  nl: {
    logoAlt: "GLR Echtwerk",
    introStart: "Jouw",
    introHighlight: "creatieve",
    introMiddle:
      " toekomst begint hier! Kies je richting en ontdek welke plek bij jouw",
    introTalent: "talent",
    introEnd: " past.",
    filtersHeading: "Filters:",
    filterCategories: "Filtercategorie",
    courses: "Opleidingen",
    labels: "Labels",
    noFilters: "Geen filters beschikbaar.",
    resetFilters: "Reset filters",
    login: "Inloggen →",
    languageSwitcher: "Taal kiezen",
  },
  en: {
    logoAlt: "GLR Echtwerk",
    introStart: "Your",
    introHighlight: "creative",
    introMiddle:
      " future starts here! Choose your path and discover which place suits your",
    introTalent: "talent",
    introEnd: ".",
    filtersHeading: "Filters:",
    filterCategories: "Filter category",
    courses: "Courses",
    labels: "Labels",
    noFilters: "No filters available.",
    resetFilters: "Reset filters",
    login: "Log in →",
    languageSwitcher: "Choose language",
  },
};
