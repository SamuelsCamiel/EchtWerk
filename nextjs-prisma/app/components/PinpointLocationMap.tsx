"use client";

import { setWorkerUrl } from "maplibre-gl";
import Map, { Marker, type MapRef } from "react-map-gl/maplibre";
import { useEffect, useRef } from "react";
import type { PinpointLocationMapProps } from "./PinpointLocationPicker";
import "maplibre-gl/dist/maplibre-gl.css";
import "../Styling/pinpoint-location-picker.css";

const defaultLocation = {
  longitude: 4.488208488130745,
  latitude: 51.88916870965964,
};

const workerUrl = new URL(
  "maplibre-gl/dist/maplibre-gl-worker.mjs",
  import.meta.url,
).toString();

setWorkerUrl(workerUrl);

export default function PinpointLocationMap({
  latitude,
  longitude,
  onLocationSelect,
}: PinpointLocationMapProps) {
  const mapRef = useRef<MapRef>(null);
  const hasLocation =
    latitude !== undefined &&
    longitude !== undefined &&
    Number.isFinite(latitude) &&
    Number.isFinite(longitude);

  useEffect(() => {
    if (hasLocation) {
      mapRef.current?.flyTo({
        center: [longitude, latitude],
        zoom: 14,
      });
    }
  }, [hasLocation, latitude, longitude]);

  return (
    <Map
      ref={mapRef}
      initialViewState={{
        longitude: hasLocation ? longitude : defaultLocation.longitude,
        latitude: hasLocation ? latitude : defaultLocation.latitude,
        zoom: hasLocation ? 14 : 12,
      }}
      minZoom={1.5}
      maxZoom={20}
      mapStyle="/map1.json"
      style={{ width: "100%", height: "100%" }}
      onClick={(event) => {
        onLocationSelect({
          latitude: Number(event.lngLat.lat.toFixed(6)),
          longitude: Number(event.lngLat.lng.toFixed(6)),
        });
      }}
    >
      {hasLocation && (
        <Marker longitude={longitude} latitude={latitude} anchor="center">
          <span className="pinpoint-map-marker" aria-hidden="true" />
        </Marker>
      )}
    </Map>
  );
}
