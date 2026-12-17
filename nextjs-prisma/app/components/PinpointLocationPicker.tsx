"use client";

import dynamic from "next/dynamic";

export interface LocationCoordinates {
  latitude: number;
  longitude: number;
}

export interface PinpointLocationMapProps {
  latitude?: number;
  longitude?: number;
  onLocationSelect: (coordinates: LocationCoordinates) => void;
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
  return (
    <div className="pinpoint-location-picker" role="group" aria-label="Locatie kiezen">
      <p className="pinpoint-location-hint">
        Klik op de kaart om de locatie te kiezen.
      </p>
      <div className="pinpoint-location-map">
        <PinpointLocationMap
          latitude={latitude}
          longitude={longitude}
          onLocationSelect={onLocationSelect}
        />
      </div>
    </div>
  );
}
