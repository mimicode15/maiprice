"use client";

import "mapbox-gl/dist/mapbox-gl.css";
import { useEffect, useRef } from "react";
import Map, {
  Marker,
  NavigationControl,
  type MapRef,
} from "react-map-gl/mapbox";
import { CHAINS, DEMO_PIN_PRICES, DEMO_STORES } from "@/lib/demo-data";
import { thb } from "@/lib/pricing";
import { useUi } from "@/store/ui-store";

const TOKEN = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;
const STYLE =
  process.env.NEXT_PUBLIC_MAPBOX_STYLE || "mapbox://styles/mapbox/standard";

export default function StoreMap() {
  const mapRef = useRef<MapRef>(null);
  const selectedStoreId = useUi((s) => s.selectedStoreId);
  const selectStore = useUi((s) => s.selectStore);
  const selectedProductId = useUi((s) => s.selectedProductId);
  const productPrices = selectedProductId
    ? DEMO_PIN_PRICES[selectedProductId]
    : undefined;

  useEffect(() => {
    // The details panel opens/closes with the selection, changing the map's width.
    mapRef.current?.resize();
    const store = DEMO_STORES.find((s) => s.id === selectedStoreId);
    if (store && mapRef.current) {
      mapRef.current.flyTo({
        center: [store.lng, store.lat],
        zoom: 14.5,
        duration: 1200,
      });
    }
  }, [selectedStoreId]);

  if (!TOKEN) {
    return (
      <div className="bg-cream-deep flex h-full w-full items-center justify-center p-8 text-center">
        <div>
          <p className="font-display text-2xl">Map needs a token</p>
          <p className="text-ink-soft mt-2 text-sm">
            Add NEXT_PUBLIC_MAPBOX_TOKEN to frontend/.env.local, then restart
            npm run dev.
          </p>
        </div>
      </div>
    );
  }

  return (
    <Map
      ref={mapRef}
      mapboxAccessToken={TOKEN}
      initialViewState={{
        longitude: 98.99,
        latitude: 18.79,
        zoom: 13.4,
        pitch: 35,
      }}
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
        const color = CHAINS[store.chain].pin;
        const active = store.id === selectedStoreId;
        const pinPrice = productPrices?.[store.id];
        const rising = pinPrice ? pinPrice.change > 0 : false;
        const trendColor = rising ? "#15803d" : "#dc2626";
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
              aria-label={
                pinPrice
                  ? `${store.name}: ${thb(pinPrice.price)}, ${rising ? "up" : "down"} ${Math.abs(pinPrice.change)}%`
                  : store.name
              }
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
                  marginBottom: 4,
                  padding: pinPrice ? "2px 7px 3px" : "2px 7px",
                  borderRadius: pinPrice ? 10 : 9999,
                  background: "#ffffff",
                  color: "#2d2a26",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  lineHeight: 1.25,
                  border: `2px solid ${color}`,
                  fontSize: 11,
                  fontWeight: 800,
                  whiteSpace: "nowrap",
                  boxShadow: "0 2px 6px rgba(0,0,0,0.18)",
                }}
              >
                {chain.name}
                {pinPrice && (
                  <span style={{ color: trendColor }}>
                    {`${thb(pinPrice.price)} ${rising ? "▲" : "▼"} (${rising ? "+" : "−"}${Math.abs(pinPrice.change).toFixed(1)}%)`}
                  </span>
                )}
              </span>
              <span
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: "50% 50% 50% 0",
                  transform: "rotate(-45deg)",
                  background: color,
                  border: "3px solid #ffffff",
                  boxShadow: active
                    ? `0 0 0 6px ${color}55, 0 6px 12px rgba(0,0,0,0.35)`
                    : "0 6px 12px rgba(0,0,0,0.3)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  marginBottom: 5,
                }}
              >
                <span
                  style={{
                    transform: "rotate(45deg)",
                    color: "#ffffff",
                    fontSize: 11,
                    letterSpacing: "-0.02em",
                    fontWeight: 900,
                    textShadow: "0 1px 2px rgba(0,0,0,0.35)",
                  }}
                >
                  {chain.short}
                </span>
              </span>
            </button>
          </Marker>
        );
      })}
    </Map>
  );
}
