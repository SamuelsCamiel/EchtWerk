"use client";

import ReactMap from "react-map-gl/maplibre";
import "maplibre-gl/dist/maplibre-gl.css";
import { setWorkerUrl } from "maplibre-gl";

const workerUrl = new URL(
  "maplibre-gl/dist/maplibre-gl-worker.mjs",
  import.meta.url,
).toString();
setWorkerUrl(workerUrl);

export default function MapView() {
  return (
    <div className="Map_Container">
      <ReactMap
        initialViewState={{
          longitude: 4.488208488130745,
          latitude: 51.88916870965964,
          minZoom: 3,
          Zoom: 12,
          maxZoom: 20
        }}
        style={{ width: "100%", height: "100%" }}
        mapStyle="./map1.json"
        maxTileCacheSize={9000000} // keep more tiles in memory while panning/zooming
        refreshExpiredTiles={false} // don't re-request tiles that merely expired
      />
    </div>
  );
}