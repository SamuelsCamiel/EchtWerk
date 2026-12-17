
"use client";

import * as maplibregl from "maplibre-gl";
import ReactMap, { Marker, type MapRef } from "react-map-gl/maplibre";
import { useEffect, useRef, useState} from "react";
import { setWorkerUrl } from "maplibre-gl";
  
import "maplibre-gl/dist/maplibre-gl.css";
import map from "react-map-gl/maplibre";

interface MapViewProps {
  onZoomChange: (zoom: number) => void;
  onStartLocationChange: (isAtStart: boolean) => void;
  resetKey: number;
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
  onZoomChange,
  onStartLocationChange,
  resetKey,
}: MapViewProps) {
  const mapRef = useRef<MapRef>(null);
  const isAtStartRef = useRef(true);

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
      />
    </div>
  );
}
