"use client";

import "mapbox-gl/dist/mapbox-gl.css";
import { useEffect, useRef } from "react";
import Map, { Marker, NavigationControl, type MapRef } from "react-map-gl/mapbox";
import { CHAINS, DEMO_STORES, type ChainId } from "@/lib/demo-data";
import { useUi } from "@/store/ui-store";

const TOKEN = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;
const STYLE = process.env.NEXT_PUBLIC_MAPBOX_STYLE || "mapbox://styles/mapbox/standard";

// Stronger versions of the palette so pins pop on the map.
const PIN_COLORS: Record<ChainId, string> = {
  tops: "#F2924F",
  lotus: "#3FB8AC",
  bigc: "#8CC63F",
};

export default function StoreMap() {
  const mapRef = useRef<MapRef>(null);
  const selectedStoreId = useUi((s) => s.selectedStoreId);
  const selectStore = useUi((s) => s.selectStore);

  useEffect(() => {
    const store = DEMO_STORES.find((s) => s.id === selectedStoreId);
    if (store && mapRef.current) {
      mapRef.current.flyTo({ center: [store.lng, store.lat], zoom: 14.5, duration: 1200 });
    }
  }, [selectedStoreId]);

  if (!TOKEN) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-cream-deep p-8 text-center">
        <div>
          <p className="font-display text-2xl">Map needs a token</p>
          <p className="mt-2 text-sm text-ink-soft">
            Add NEXT_PUBLIC_MAPBOX_TOKEN to frontend/.env.local, then restart npm run dev.
          </p>
        </div>
      </div>
    );
  }

  return (
    <Map
      ref={mapRef}
      mapboxAccessToken={TOKEN}
      initialViewState={{ longitude: 98.99, latitude: 18.79, zoom: 12.6, pitch: 35 }}
      mapStyle={STYLE}
      style={{ width: "100%", height: "100%" }}
      onLoad={() => {
        if (!STYLE.includes("standard")) return;
        try {
          const map = mapRef.current?.getMap();
          map?.setConfigProperty("basemap", "lightPreset", "day");
          map?.setConfigProperty("basemap", "showPointOfInterestLabels", false);
        } catch {
          /* style has no config API; keep defaults */
        }
      }}
    >
      <NavigationControl position="bottom-right" />
      {DEMO_STORES.map((store) => {
        const chain = CHAINS[store.chain];
        const color = PIN_COLORS[store.chain];
        const active = store.id === selectedStoreId;
        return (
          <Marker
            key={store.id}
            longitude={store.lng}
            latitude={store.lat}
            anchor="bottom"
            style={{ zIndex: active ? 10 : 1 }}
            onClick={(e) => {
              e.originalEvent.stopPropagation();
              selectStore(store.id);
            }}
          >
            <button
              type="button"
              aria-label={store.name}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                background: "none",
                border: 0,
                padding: 0,
                cursor: "pointer",
                transform: active ? "scale(1.25)" : "scale(1)",
                transformOrigin: "bottom center",
                transition: "transform 200ms ease",
              }}
            >
              <span
                style={{
                  marginBottom: 6,
                  padding: "3px 10px",
                  borderRadius: 9999,
                  background: "#ffffff",
                  color: "#2d2a26",
                  border: `2px solid ${color}`,
                  fontSize: 12,
                  fontWeight: 800,
                  whiteSpace: "nowrap",
                  boxShadow: "0 3px 8px rgba(0,0,0,0.18)",
                }}
              >
                {chain.name}
              </span>
              <span
                style={{
                  width: 46,
                  height: 46,
                  borderRadius: "50% 50% 50% 0",
                  transform: "rotate(-45deg)",
                  background: color,
                  border: "4px solid #ffffff",
                  boxShadow: active
                    ? `0 0 0 8px ${color}55, 0 10px 20px rgba(0,0,0,0.35)`
                    : "0 10px 20px rgba(0,0,0,0.35)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  marginBottom: 8,
                }}
              >
                <span
                  style={{
                    transform: "rotate(45deg)",
                    color: "#ffffff",
                    fontSize: 18,
                    fontWeight: 900,
                    textShadow: "0 1px 2px rgba(0,0,0,0.35)",
                  }}
                >
                  {chain.name.charAt(0)}
                </span>
              </span>
            </button>
          </Marker>
        );
      })}
    </Map>
  );
}
