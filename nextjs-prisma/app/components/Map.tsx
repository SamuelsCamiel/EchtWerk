
"use client";

import ReactMap from "react-map-gl/maplibre";
import { setWorkerUrl } from "maplibre-gl";

import "maplibre-gl/dist/maplibre-gl.css";

interface MapViewProps {
  onZoomChange: (zoom: number) => void;
}

// Configure the MapLibre worker.
const workerUrl = new URL(
  "maplibre-gl/dist/maplibre-gl-worker.mjs",
  import.meta.url
).toString();

setWorkerUrl(workerUrl);

export default function MapView({ onZoomChange }: MapViewProps) {
  return (
    <div className="Map_Container">
      <ReactMap
        initialViewState={{
          longitude: 4.488208488130745,
          latitude: 51.88916870965964,
          zoom: 12,
        }}
        minZoom={1.5}
        maxZoom={20}
        style={{
          width: "100%",
          height: "100%",
        }}
        mapStyle="./map1.json"
        maxTileCacheSize={9000000}
        refreshExpiredTiles={false}
        onMove={(event) => onZoomChange(event.viewState.zoom)}
      />
    </div>
  );
}
