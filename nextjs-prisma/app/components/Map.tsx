
"use client";

import ReactMap, {
  Marker,
  Popup,
  type MapRef,
} from "react-map-gl/maplibre";
import { useEffect, useRef, useState } from "react";
import { setWorkerUrl } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import type { MapPinpoint, PublicPinpointsResponse } from "@/lib/map-pinpoints";
import "../Styling/Map.Pinpoints.css";

interface MapViewProps {
  selectedCourseIds: (number | string)[];
  selectedLabelIds: (number | string)[];
  onZoomChange: (zoom: number) => void;
  onStartLocationChange: (isAtStart: boolean) => void;
  resetKey: number;
}

function isMapPinpoint(value: unknown): value is MapPinpoint {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  return (
    "id" in value &&
    typeof value.id === "number" &&
    "title" in value &&
    typeof value.title === "string" &&
    "description" in value &&
    typeof value.description === "string" &&
    "shortDescription" in value &&
    typeof value.shortDescription === "string" &&
    "companyName" in value &&
    typeof value.companyName === "string" &&
    "studentName" in value &&
    typeof value.studentName === "string" &&
    "latitude" in value &&
    typeof value.latitude === "number" &&
    Number.isFinite(value.latitude) &&
    "longitude" in value &&
    typeof value.longitude === "number" &&
    Number.isFinite(value.longitude) &&
    "courseId" in value &&
    typeof value.courseId === "number" &&
    "courseName" in value &&
    typeof value.courseName === "string" &&
    "courseColor" in value &&
    typeof value.courseColor === "string" &&
    "labelId" in value &&
    typeof value.labelId === "number" &&
    "labelName" in value &&
    typeof value.labelName === "string" &&
    "labelColor" in value &&
    typeof value.labelColor === "string"
  );
}

function isPinpointsResponse(
  value: unknown,
): value is Pick<PublicPinpointsResponse, "pinpoints"> {
  return (
    typeof value === "object" &&
    value !== null &&
    "pinpoints" in value &&
    Array.isArray(value.pinpoints) &&
    value.pinpoints.every(isMapPinpoint)
  );
}

const initialViewState = {
  longitude: 4.488208488130745,
  latitude: 51.88916870965964,
  zoom: 12,
};

// Configure the MapLibre worker.
const workerUrl = new URL(
  "maplibre-gl/dist/maplibre-gl-worker.mjs",
  import.meta.url
).toString();

setWorkerUrl(workerUrl);

export default function MapView({
  selectedCourseIds,
  selectedLabelIds,
  onZoomChange,
  onStartLocationChange,
  resetKey,
}: MapViewProps) {
  const mapRef = useRef<MapRef>(null);
  const isAtStartRef = useRef(true);
  const [pinpoints, setPinpoints] = useState<MapPinpoint[]>([]);
  const [selectedPinpointId, setSelectedPinpointId] = useState<number | null>(
    null,
  );
  const [pinpointLoadError, setPinpointLoadError] = useState<string | null>(
    null,
  );

  useEffect(() => {
    let isMounted = true;

    const loadPinpoints = async () => {
      try {
        const response = await fetch("/api/pinpoints", { cache: "no-store" });
        if (!response.ok) {
          throw new Error(`Pinpoints laden is mislukt (${response.status}).`);
        }

        const data: unknown = await response.json();
        if (!isPinpointsResponse(data)) {
          throw new Error("De server heeft ongeldige pinpointgegevens teruggegeven.");
        }

        if (isMounted) {
          setPinpoints(data.pinpoints);
          setPinpointLoadError(null);
        }
      } catch (error) {
        if (isMounted) {
          setPinpointLoadError(
            error instanceof Error
              ? error.message
              : "Pinpoints konden niet worden geladen.",
          );
        }
      }
    };

    void loadPinpoints();
    return () => {
      isMounted = false;
    };
  }, []);

  const visiblePinpoints = pinpoints.filter(
    (pinpoint) =>
      (selectedCourseIds.length === 0 ||
        selectedCourseIds.includes(pinpoint.courseId)) &&
      (selectedLabelIds.length === 0 ||
        selectedLabelIds.includes(pinpoint.labelId)),
  );
  const selectedPinpoint =
    visiblePinpoints.find((pinpoint) => pinpoint.id === selectedPinpointId) ??
    null;

  useEffect(() => {
    if (resetKey === 0 || !mapRef.current) {
      return;
    }
    
    mapRef.current.flyTo({
      center: [initialViewState.longitude, initialViewState.latitude],
      zoom: initialViewState.zoom,
      bearing: 0,
      pitch: 0,
      duration: 1000,
    });
  }, [resetKey]);

  return (
    <div className="Map_Container">
      <ReactMap   
        ref={mapRef}
        initialViewState={initialViewState}
        minZoom={1.5}
        maxZoom={20}
        style={{
          width: "100%",
          height: "100%",
        }}
        mapStyle="./map1.json"
        maxTileCacheSize={9000000}
        refreshExpiredTiles={false}
        onClick={() => setSelectedPinpointId(null)}
        onMove={(event) => {
          onZoomChange(event.viewState.zoom);

          const { longitude, latitude, zoom, bearing, pitch } =
            event.viewState;
          const isAtStart =
            Math.abs(longitude - initialViewState.longitude) < 0.00001 &&
            Math.abs(latitude - initialViewState.latitude) < 0.00001 &&
            Math.abs(zoom - initialViewState.zoom) < 0.001 &&
            Math.abs(bearing) < 0.1 &&
            Math.abs(pitch) < 0.1;

          if (isAtStart !== isAtStartRef.current) {
            isAtStartRef.current = isAtStart;
            onStartLocationChange(isAtStart);
          }
        }}
      >
        {visiblePinpoints.map((pinpoint) => (
          <Marker
            key={pinpoint.id}
            longitude={pinpoint.longitude}
            latitude={pinpoint.latitude}
            anchor="center"
          >
            <button
              type="button"
              className="Map_PinpointMarker"
              style={{ backgroundColor: pinpoint.courseColor }}
              aria-label={`${pinpoint.title}, ${pinpoint.courseName}`}
              title={`${pinpoint.title} - ${pinpoint.courseName}`}
              onClick={(event) => {
                event.stopPropagation();
                setSelectedPinpointId(pinpoint.id);
              }}
            />
          </Marker>
        ))}

        {selectedPinpoint && (
          <Popup
            longitude={selectedPinpoint.longitude}
            latitude={selectedPinpoint.latitude}
            anchor="bottom"
            offset={18}
            closeOnClick={false}
            onClose={() => setSelectedPinpointId(null)}
          >
            <div className="Map_PinpointPopup">
              <h2>{selectedPinpoint.title}</h2>
              <p>{selectedPinpoint.description}</p>
              <p>
                {selectedPinpoint.courseName} · {selectedPinpoint.labelName}
              </p>
            </div>
          </Popup>
        )}
      </ReactMap>
      {pinpointLoadError && (
        <p className="Map_PinpointError" role="alert">
          {pinpointLoadError}
        </p>
      )}
    </div>
  );
}
