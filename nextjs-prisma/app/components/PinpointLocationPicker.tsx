"use client";

import dynamic from "next/dynamic";
import { useState } from "react";

export interface LocationCoordinates {
  latitude: number;
  longitude: number;
}

export interface PinpointLocationMapProps {
  latitude?: number;
  longitude?: number;
  onLocationSelect: (coordinates: LocationCoordinates) => void;
}

interface LocationSearchResult extends LocationCoordinates {
  displayName: string;
}

const PinpointLocationMap = dynamic<PinpointLocationMapProps>(
  () => import("./PinpointLocationMap"),
  {
    ssr: false,
    loading: () => (
      <div className="pinpoint-map-loading" role="status">
        Kaart laden...
      </div>
    ),
  },
);

export function PinpointLocationPicker({
  latitude,
  longitude,
  onLocationSelect,
}: PinpointLocationMapProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<LocationSearchResult[]>([]);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [searching, setSearching] = useState(false);

  const handleSearch = async () => {
    const searchTerm = query.trim();
    if (!searchTerm || searching) {
      return;
    }

    setSearching(true);
    setSearchError(null);
    setResults([]);
    try {
      const response = await fetch(
        `/api/auth/geocode?q=${encodeURIComponent(searchTerm)}`,
      );
      const data: unknown = await response.json();
      if (!response.ok) {
        const message =
          typeof data === "object" &&
          data !== null &&
          "error" in data &&
          typeof data.error === "string"
            ? data.error
            : "Locaties zoeken is mislukt.";
        throw new Error(message);
      }

      if (!Array.isArray(data)) {
        throw new Error("Locaties zoeken gaf een ongeldig antwoord.");
      }

      const validResults = data.filter(
        (result): result is LocationSearchResult =>
          typeof result === "object" &&
          result !== null &&
          "displayName" in result &&
          typeof result.displayName === "string" &&
          "latitude" in result &&
          typeof result.latitude === "number" &&
          Number.isFinite(result.latitude) &&
          result.latitude >= -90 &&
          result.latitude <= 90 &&
          "longitude" in result &&
          typeof result.longitude === "number" &&
          Number.isFinite(result.longitude) &&
          result.longitude >= -180 &&
          result.longitude <= 180,
      );
      setResults(validResults);
      if (validResults.length === 0) {
        setSearchError("Geen locaties gevonden. Probeer een andere zoekterm.");
      }
    } catch (error) {
      setSearchError(
        error instanceof Error
          ? error.message
          : "Locaties zoeken is tijdelijk niet beschikbaar.",
      );
    } finally {
      setSearching(false);
    }
  };

  const selectResult = (result: LocationSearchResult) => {
    onLocationSelect({
      latitude: result.latitude,
      longitude: result.longitude,
    });
    setQuery(result.displayName);
    setResults([]);
    setSearchError(null);
  };

  return (
    <div className="pinpoint-location-picker" role="group" aria-label="Locatie kiezen">
      <p className="pinpoint-location-hint">
        Zoek een plaats of adres en kies een resultaat, of klik op de kaart.
      </p>
      <div className="pinpoint-location-search" role="search">
        <input
          type="search"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setResults([]);
            setSearchError(null);
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              void handleSearch();
            }
          }}
          placeholder="Bijv. Dam, Amsterdam"
          aria-label="Zoek een plaats of adres"
          autoComplete="street-address"
          maxLength={200}
        />
        <button
          type="button"
          onClick={() => void handleSearch()}
          disabled={searching || !query.trim()}
        >
          {searching ? "Zoeken..." : "Zoeken"}
        </button>
      </div>
      {searchError && (
        <p className="pinpoint-location-error" role="status">
          {searchError}
        </p>
      )}
      {results.length > 0 && (
        <ul className="pinpoint-location-results" aria-label="Zoekresultaten">
          {results.map((result, index) => (
            <li key={`${result.latitude}-${result.longitude}-${index}`}>
              <button type="button" onClick={() => selectResult(result)}>
                {result.displayName}
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="pinpoint-location-map">
        <PinpointLocationMap
          latitude={latitude}
          longitude={longitude}
          onLocationSelect={onLocationSelect}
        />
      </div>
      <p className="pinpoint-location-attribution">
        Zoekresultaten van{" "}
        <a
          href="https://www.openstreetmap.org/copyright"
          target="_blank"
          rel="noreferrer"
        >
          OpenStreetMap
        </a>
        .
      </p>
    </div>
  );
}
