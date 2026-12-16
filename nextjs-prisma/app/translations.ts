export type Locale = "nl" | "en";
export type LocalizedText = Record<Locale, string>;

export interface Translations {
  logoAlt: string;
  introStart: string;
  introHighlight: string;
  introMiddle: string;
  introDirection: string;
  introTalent: string;
  introEnd: string;
  filtersHeading: string;
  filterCategories: string;
  courses: string;
  labels: string;
  noFilters: string;
  resetFilters: string;
  resetMapAndFilters: string;
  idleResetHeading: string;
  idleResetDescription: string;
  login: string;
  languageSwitcher: string;
  mapLoading: string;
  ctaLead: string;
  ctaLink: string;
}

export const translations: Record<Locale, Translations> = {
  nl: {
    logoAlt: "GLR Echtwerk",
    introStart: "Jouw",
    introHighlight: "creatieve",
    introMiddle: " toekomst begint hier!",
    introDirection: " Kies je richting en ontdek welke plek bij jouw",
    introTalent: "talent",
    introEnd: " past.",
    filtersHeading: "Filters:",
    filterCategories: "Filtercategorie",
    courses: "Opleidingen",
    labels: "Labels",
    noFilters: "Geen filters beschikbaar.",
    resetFilters: "Reset filters",
    resetMapAndFilters: "Reset kaart en filters",
    idleResetHeading: "Automatische reset",
    idleResetDescription: "De kaart en filters worden automatisch teruggezet.",
    login: "Inloggen →",
    languageSwitcher: "Taal kiezen",
    mapLoading: "Kaart laden...",
    ctaLead: "Stuur je eigen project via",
    ctaLink: "www.glr.nl/echtwerk",
  },
  en: {
    logoAlt: "GLR Echtwerk",
    introStart: "Your",
    introHighlight: "creative",
    introMiddle: " future starts here!",
    introDirection: " Choose your path and discover which place suits your",
    introTalent: "talent",
    introEnd: ".",
    filtersHeading: "Filters:",
    filterCategories: "Filter category",
    courses: "Courses",
    labels: "Labels",
    noFilters: "No filters available.",
    resetFilters: "Reset filters",
    resetMapAndFilters: "Reset map and filters",
    idleResetHeading: "Automatische reset",
    idleResetDescription: "De kaart en filters worden automatisch teruggezet.",
    login: "Log in →",
    languageSwitcher: "Choose language",
    mapLoading: "Loading map...",
    ctaLead: "Send your own project via",
    ctaLink: "www.glr.nl/echtwerk",
  },
};
