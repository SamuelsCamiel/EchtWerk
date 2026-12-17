
"use client";

import ReactMap, {
  Marker,
  type MapRef,
} from "react-map-gl/maplibre";
import Image from "next/image";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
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
    "hoverText" in value &&
    (typeof value.hoverText === "string" || value.hoverText === null) &&
    "hoverImageUrl" in value &&
    (typeof value.hoverImageUrl === "string" || value.hoverImageUrl === null) &&
    "address" in value &&
    (typeof value.address === "string" || value.address === null) &&
    "media" in value &&
    Array.isArray(value.media) &&
    value.media.every(
      (media) =>
        typeof media === "object" &&
        media !== null &&
        "id" in media &&
        typeof media.id === "number" &&
        "url" in media &&
        typeof media.url === "string" &&
        "fileName" in media &&
        typeof media.fileName === "string" &&
        "mimeType" in media &&
        typeof media.mimeType === "string",
    ) &&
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

interface MapStorySlide {
  pinpoint: MapPinpoint;
  media: MapPinpoint["media"][number] | null;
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
  const [selectedStoryIndex, setSelectedStoryIndex] = useState(0);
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
  const storySlides = useMemo<MapStorySlide[]>(() => {
    if (!activeSelectedGroup) return [];

    const slides: MapStorySlide[] = [];
    for (const pinpoint of activeSelectedGroup.pinpoints) {
      if (pinpoint.media.length === 0) {
        slides.push({ pinpoint, media: null });
      } else {
        pinpoint.media.forEach((media) => slides.push({ pinpoint, media }));
      }
    }
    return slides;
  }, [activeSelectedGroup]);
  const activeStoryIndex =
    storySlides.length === 0
      ? 0
      : Math.min(selectedStoryIndex, storySlides.length - 1);
  const currentStory = storySlides[activeStoryIndex] ?? null;

  useEffect(() => {
    if (!activeSelectedGroup) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedGroup(null);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        setSelectedStoryIndex(
          Math.min(activeStoryIndex + 1, storySlides.length - 1),
        );
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        setSelectedStoryIndex(Math.max(activeStoryIndex - 1, 0));
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeSelectedGroup, activeStoryIndex, storySlides.length]);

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
                    setSelectedStoryIndex(0);
                    setSelectedGroup({ key: group.key, filterState });
                  }}
                />
                <div className="Map_PinpointTooltip" role="tooltip">
                  {group.pinpoints.map((pinpoint) => (
                    <div
                      className="Map_PinpointTooltipItem"
                      key={pinpoint.id}
                      style={{ backgroundColor: pinpoint.courseColor }}
                    >
                      <strong>{pinpoint.title}</strong>
                      {pinpoint.hoverText && <p>{pinpoint.hoverText}</p>}
                      {pinpoint.hoverImageUrl && (
                        <Image
                          src={pinpoint.hoverImageUrl}
                          alt={`Hoverafbeelding voor ${pinpoint.title}`}
                          width={560}
                          height={280}
                          unoptimized
                        />
                      )}
                    </div>
                  ))}
                </div>
                {group.pinpoints.length > 1 && (
                  <span className="Map_PinpointCount" aria-hidden="true">
                    {group.pinpoints.length}
                  </span>
                )}
              </div>
            </Marker>
          );
        })}

      </ReactMap>
      {activeSelectedGroup && currentStory && (
        <div
          className="Map_StoryOverlay"
          onClick={() => setSelectedGroup(null)}
        >
          <section
            className="Map_Story"
            role="dialog"
            aria-modal="true"
            aria-labelledby="map-story-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="Map_StoryProgress" aria-hidden="true">
              {storySlides.map((slide, index) => (
                <span
                  className={
                    index <= activeStoryIndex
                      ? "Map_StoryProgressSegment is-active"
                      : "Map_StoryProgressSegment"
                  }
                  key={`${slide.pinpoint.id}-${slide.media?.id ?? "text"}`}
                />
              ))}
            </div>
            <header className="Map_StoryHeader">
              <div>
                <h2 id="map-story-title">{currentStory.pinpoint.title}</h2>
                <span>{currentStory.pinpoint.courseName}</span>
              </div>
              <button
                type="button"
                className="Map_StoryClose"
                aria-label="Story sluiten"
                onClick={() => setSelectedGroup(null)}
              >
                <X size={22} />
              </button>
            </header>

            <div className="Map_StoryStage">
              {currentStory.media ? (
                currentStory.media.mimeType.startsWith("video/") ? (
                  <video
                    key={currentStory.media.id}
                    className="Map_StoryMedia"
                    src={currentStory.media.url}
                    controls
                    autoPlay
                    muted
                    playsInline
                  >
                    Je browser ondersteunt deze video niet.
                  </video>
                ) : (
                  <Image
                    key={currentStory.media.id}
                    className="Map_StoryMedia"
                    src={currentStory.media.url}
                    alt={`${currentStory.pinpoint.title}: ${currentStory.media.fileName}`}
                    width={720}
                    height={1280}
                    unoptimized
                  />
                )
              ) : (
                <div className="Map_StoryTextOnly">
                  <p>{currentStory.pinpoint.description}</p>
                </div>
              )}

              {activeStoryIndex > 0 && (
                <button
                  type="button"
                  className="Map_StoryNavigation Map_StoryPrevious"
                  aria-label="Vorige story"
                  onClick={() =>
                    setSelectedStoryIndex(Math.max(activeStoryIndex - 1, 0))
                  }
                >
                  <ChevronLeft size={24} />
                </button>
              )}
              {activeStoryIndex < storySlides.length - 1 && (
                <button
                  type="button"
                  className="Map_StoryNavigation Map_StoryNext"
                  aria-label="Volgende story"
                  onClick={() =>
                    setSelectedStoryIndex(
                      Math.min(activeStoryIndex + 1, storySlides.length - 1),
                    )
                  }
                >
                  <ChevronRight size={24} />
                </button>
              )}

              <div className="Map_StoryDetails">
                {currentStory.media && (
                  <p className="Map_StoryDescription">
                    {currentStory.pinpoint.description}
                  </p>
                )}
                <div className="Map_StoryMeta">
                  <span
                    className="Map_PinpointLabelPill"
                    style={{
                      backgroundColor: currentStory.pinpoint.labelColor,
                    }}
                  >
                    {currentStory.pinpoint.labelName}
                  </span>
                  {currentStory.pinpoint.address && (
                    <span>{currentStory.pinpoint.address}</span>
                  )}
                  <span className="Map_StoryCoordinates">
                    {currentStory.pinpoint.latitude},{" "}
                    {currentStory.pinpoint.longitude}
                  </span>
                </div>
                <span className="Map_StoryCounter">
                  {activeStoryIndex + 1} / {storySlides.length}
                </span>
              </div>
            </div>
          </section>
        </div>
      )}
      {pinpointLoadError && (
        <p className="Map_PinpointError" role="alert">
          {pinpointLoadError}
        </p>
      )}
    </div>
  );
}
