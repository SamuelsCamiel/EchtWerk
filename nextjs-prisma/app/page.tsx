
"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import {
  createContext,
  useContext,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import { Frontend_Navbar } from "./components/Frontend-Navbar";
import { IdleResetModal } from "./components/Idle-Reset-Modal";
import { translations, type Locale } from "./translations";

const LocaleContext = createContext<Locale>("nl");
const idleTimeoutMs = 60_000;
const idleResetDurationMs = 2 * 60_000;

function MapLoading() {
  const locale = useContext(LocaleContext);
  const mapLoading = translations[locale].mapLoading;

  return (
    <div
      className="Map_Container"
      aria-label={mapLoading}
      role="status"
    >
      {mapLoading}
    </div>
  );
}

const MapView = dynamic(
  () => import("./components/Map"),
  {
    ssr: false,
    loading: () => <MapLoading />,
  }
);

export default function HomePage() {
  const locale: Locale = "nl";
  const [selectedLanguage, setSelectedLanguage] = useState<"nl" | "en">("nl");
  const [zoom, setZoom] = useState(12);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [resetKey, setResetKey] = useState(0);
  const [idleSecondsRemaining, setIdleSecondsRemaining] = useState<
    number | null
  >(null);
  const [selectedCourseIds, setSelectedCourseIds] = useState<
    (number | string)[]
  >([]);
  const [selectedLabelIds, setSelectedLabelIds] = useState<
    (number | string)[]
  >([]);
  const hasSelectedFiltersRef = useRef(false);
  const mapAtStartRef = useRef(true);
  const messages = translations[locale];

  const resetToInitialState = useCallback(() => {
    setIdleSecondsRemaining(null);
    setSelectedCourseIds([]);
    setSelectedLabelIds([]);
    hasSelectedFiltersRef.current = false;
    mapAtStartRef.current = true;
    setResetKey((currentKey) => currentKey + 1);
  }, []);

  useEffect(() => {
    let idleTimeout: ReturnType<typeof setTimeout>;
    let countdownInterval: ReturnType<typeof setInterval>;
    let countdownDeadline = 0;

    const clearTimers = () => {
      clearTimeout(idleTimeout);
      clearInterval(countdownInterval);
    };

    const armIdleTimer = () => {
      idleTimeout = setTimeout(() => {
        if (!hasSelectedFiltersRef.current && mapAtStartRef.current) {
          armIdleTimer();
          return;
        }

        countdownDeadline = Date.now() + idleResetDurationMs;
        setIdleSecondsRemaining(idleResetDurationMs / 1000);

        countdownInterval = setInterval(() => {
          const secondsRemaining = Math.ceil(
            (countdownDeadline - Date.now()) / 1000
          );

          if (secondsRemaining <= 0) {
            clearTimers();
            resetToInitialState();
            armIdleTimer();
            return;
          }

          setIdleSecondsRemaining(secondsRemaining);
        }, 250);
      }, idleTimeoutMs);
    };

    const handleActivity = () => {
      clearTimers();
      setIdleSecondsRemaining(null);
      armIdleTimer();
    };

    const activityEvents: (keyof WindowEventMap)[] = [
      "pointerdown",
      "pointermove",
      "keydown",
      "wheel",
      "scroll",
      "touchstart",
      "touchmove",
      "input",
      "click",
    ];

    armIdleTimer();
    activityEvents.forEach((eventName) =>
      window.addEventListener(eventName, handleActivity, { passive: true })
    );

    return () => {
      clearTimers();
      activityEvents.forEach((eventName) =>
        window.removeEventListener(eventName, handleActivity)
      );
    };
  }, [resetToInitialState]);

  return (
    <LocaleContext.Provider value={locale}>
      <main className="Home_Layout">
        <Frontend_Navbar
          key={resetKey}
          messages={messages}
          isMenuOpen={isMenuOpen}
          onMenuOpenChange={setIsMenuOpen}
          onFilterSelectionChange={(courseIds, labelIds) => {
            setSelectedCourseIds(courseIds);
            setSelectedLabelIds(labelIds);
            hasSelectedFiltersRef.current =
              courseIds.length > 0 || labelIds.length > 0;
          }}
          onResetAll={resetToInitialState}
        />

        <div className="Map_Frame">
          <MapView
            selectedCourseIds={selectedCourseIds}
            selectedLabelIds={selectedLabelIds}
            onZoomChange={setZoom}
            onStartLocationChange={(isAtStart) => {
              mapAtStartRef.current = isAtStart;
            }}
            resetKey={resetKey}
          />

          {zoom < 15 && (
            <div
              className="Language_Switcher"
              role="group"
              aria-label={messages.languageSwitcher}
            >
              <button
                type="button"
                className="Language_Switcher_Button"
                aria-pressed={selectedLanguage === "nl"}
                onClick={() => setSelectedLanguage("nl")}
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
                aria-pressed={selectedLanguage === "en"}
                onClick={() => setSelectedLanguage("en")}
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
        </div>

        {idleSecondsRemaining !== null && (
          <IdleResetModal
            secondsRemaining={idleSecondsRemaining}
            messages={messages}
          />
        )}

        {!isMenuOpen && (
          <p className="Echtwerk_SiteLink">
            {messages.ctaLead}{" "}
            <a
              href="https://www.glr.nl/echtwerk"
              target="_blank"
              rel="noopener noreferrer"
            >
              {messages.ctaLink}
            </a>
          </p>
        )}
      </main>
    </LocaleContext.Provider>
  );
}
