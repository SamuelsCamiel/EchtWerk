
"use client";

import ReactMap, {
  Marker,
  Popup,
  type MapRef,
} from "react-map-gl/maplibre";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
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

interface MapPinpointGroup {
  key: string;
  latitude: number;
  longitude: number;
  pinpoints: MapPinpoint[];
}

function groupPinpoints(pinpoints: MapPinpoint[]): MapPinpointGroup[] {
  const groups = new Map<string, MapPinpointGroup>();

  pinpoints.forEach((pinpoint) => {
    const key = `${pinpoint.latitude.toFixed(6)},${pinpoint.longitude.toFixed(6)}`;
    const existingGroup = groups.get(key);

    if (existingGroup) {
      existingGroup.pinpoints.push(pinpoint);
      return;
    }

    groups.set(key, {
      key,
      latitude: pinpoint.latitude,
      longitude: pinpoint.longitude,
      pinpoints: [pinpoint],
    });
  });

  return Array.from(groups.values());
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
  const [selectedGroup, setSelectedGroup] = useState<{
    key: string;
    filterState: string;
  } | null>(null);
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

  const visiblePinpoints = useMemo(
    () =>
      pinpoints.filter(
        (pinpoint) =>
          (selectedCourseIds.length === 0 ||
            selectedCourseIds.includes(pinpoint.courseId)) &&
          (selectedLabelIds.length === 0 ||
            selectedLabelIds.includes(pinpoint.labelId)),
      ),
    [pinpoints, selectedCourseIds, selectedLabelIds],
  );
  const pinpointGroups = useMemo(
    () => groupPinpoints(visiblePinpoints),
    [visiblePinpoints],
  );
  const filterState = JSON.stringify([selectedCourseIds, selectedLabelIds]);
  const activeSelectedGroup =
    selectedGroup?.filterState === filterState
      ? pinpointGroups.find((group) => group.key === selectedGroup.key) ?? null
      : null;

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
        onClick={() => setSelectedGroup(null)}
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
        {pinpointGroups.map((group) => {
          const firstPinpoint = group.pinpoints[0];

          return (
            <Marker
              key={group.key}
              longitude={group.longitude}
              latitude={group.latitude}
              anchor="center"
            >
              <div className="Map_PinpointMarkerWrapper">
                <button
                  type="button"
                  className="Map_PinpointMarker"
                  style={{ backgroundColor: firstPinpoint.courseColor }}
                  aria-label={
                    group.pinpoints.length > 1
                      ? `${group.pinpoints.length} pinpoints op deze plek: ${group.pinpoints.map(({ title }) => title).join(", ")}`
                      : `${firstPinpoint.title}, ${firstPinpoint.courseName}`
                  }
                  onClick={(event) => {
                    event.stopPropagation();
                    setSelectedGroup({ key: group.key, filterState });
                  }}
                />
                <span className="Map_PinpointTooltip" aria-hidden="true">
                  {group.pinpoints.map(({ title }) => title).join(" · ")}
                </span>
                {group.pinpoints.length > 1 && (
                  <span className="Map_PinpointCount" aria-hidden="true">
                    {group.pinpoints.length}
                  </span>
                )}
              </div>
            </Marker>
          );
        })}

        {activeSelectedGroup && (
          <Popup
            longitude={activeSelectedGroup.longitude}
            latitude={activeSelectedGroup.latitude}
            anchor="bottom"
            offset={18}
            closeOnClick={false}
            className="Map_PinpointPopupShell"
            style={
              {
                "--pinpoint-popup-color":
                  activeSelectedGroup.pinpoints[0].courseColor,
              } as CSSProperties
            }
            onClose={() => setSelectedGroup(null)}
          >
            <div className="Map_PinpointPopupList">
              {activeSelectedGroup.pinpoints.map((pinpoint) => (
                <article
                  key={pinpoint.id}
                  className="Map_PinpointPopupItem"
                  style={{ backgroundColor: pinpoint.courseColor }}
                >
                  <h2>{pinpoint.title}</h2>
                  <dl>
                    <dt>Omschrijving</dt>
                    <dd>{pinpoint.description}</dd>
                    <dt>Korte omschrijving</dt>
                    <dd>{pinpoint.shortDescription}</dd>
                    <dt>Bedrijf / component</dt>
                    <dd>{pinpoint.companyName}</dd>
                    <dt>Student</dt>
                    <dd>{pinpoint.studentName}</dd>
                    <dt>Opleiding</dt>
                    <dd>{pinpoint.courseName}</dd>
                    <dt>Label</dt>
                    <dd>
                      <span
                        className="Map_PinpointLabelPill"
                        style={{ backgroundColor: pinpoint.labelColor }}
                      >
                        {pinpoint.labelName}
                      </span>
                    </dd>
                    <dt>Coördinaten</dt>
                    <dd>
                      {pinpoint.latitude}, {pinpoint.longitude}
                    </dd>
                  </dl>
                </article>
              ))}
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
