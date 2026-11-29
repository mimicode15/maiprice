"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useState } from "react";
import {
  CHAIN_IDS,
  CHAINS,
  DEMO_PIN_PRICES,
  STORES,
  SEARCH_PRODUCTS,
} from "@/lib/demo-data";
import { thb } from "@/lib/pricing";
import { fuzzyMatch } from "@/lib/search";
import { useUi } from "@/store/ui-store";
import { StorePanel } from "@/components/store/store-panel";
import { LocationOnboarding } from "@/components/location/location-onboarding";
import { useLocation } from "@/store/location-store";

const StoreMap = dynamic(() => import("./store-map"), {
  ssr: false,
  loading: () => <div className="bg-cream-deep h-full w-full animate-pulse" />,
});

export function HeroMap() {
  const selectStore = useUi((s) => s.selectStore);
  const hasStore = useUi((s) => s.selectedStoreId !== null);
  const selectedProductId = useUi((s) => s.selectedProductId);
  const selectProduct = useUi((s) => s.selectProduct);
  const resetMap = useUi((s) => s.resetMap);
  const [query, setQuery] = useState("");
  const locationReady = useLocation((s) => s.ready);
  const asking = useLocation((s) => s.asking);
  const userLocation = useLocation((s) => s.location);
  const askLocation = useLocation((s) => s.ask);
  const loadLocation = useLocation((s) => s.load);

  useEffect(() => loadLocation(), [loadLocation]);

  const { productResults, storeResults } = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return { productResults: [], storeResults: [] };
    return {
      productResults: SEARCH_PRODUCTS.filter((p) => fuzzyMatch(q, p.name)),
      storeResults: STORES.filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          CHAINS[s.chain].name.toLowerCase().includes(q),
      ),
    };
  }, [query]);

  const activeProduct = SEARCH_PRODUCTS.find((p) => p.id === selectedProductId);
  const activeRange = useMemo(() => {
    if (!selectedProductId) return null;
    const prices = Object.values(DEMO_PIN_PRICES[selectedProductId] ?? {}).map(
      (p) => p.price,
    );
    return prices.length
      ? { min: Math.min(...prices), max: Math.max(...prices) }
      : null;
  }, [selectedProductId]);

  const chooseProduct = (id: string) => {
    selectProduct(id);
    setQuery("");
  };

  return (
    <div
      className={`border-ink/10 grid overflow-hidden rounded-3xl border bg-white/60 shadow-[0_24px_60px_-30px_rgba(45,42,38,0.4)] ${hasStore ? "lg:grid-cols-[1fr_380px]" : ""}`}
    >
      <div className="relative h-[62vh] min-h-[460px]">
        <StoreMap />

        {locationReady && asking && <LocationOnboarding />}

        {locationReady && !asking && (
          <button
            type="button"
            onClick={askLocation}
            className="border-ink/10 bg-cream/95 hover:bg-cream absolute top-3 right-3 z-10 flex max-w-[45%] items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-semibold shadow-md"
          >
            <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-blue-600 ring-2 ring-blue-200" />
            <span className="truncate">
              {userLocation ? userLocation.label : "Set your location"}
            </span>
            {userLocation && (
              <span className="text-teal-ink shrink-0">Change</span>
            )}
          </button>
        )}

        <div className="absolute top-3 left-3 z-10 w-[min(320px,calc(100%-1.5rem))]">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && productResults.length > 0) {
                chooseProduct(productResults[0].id);
              }
              if (e.key === "Escape") setQuery("");
            }}
            placeholder="Search a product"
            className="border-ink/10 bg-cream/95 placeholder:text-ink-soft focus:border-teal-ink w-full rounded-full border px-4 py-2.5 text-sm shadow-md outline-none"
          />
          {activeProduct && !query && (
            <div className="border-ink/10 bg-cream/95 mt-2 flex items-center justify-between gap-2 rounded-2xl border px-4 py-2 text-sm shadow-md">
              <span>
                <span className="font-semibold">{activeProduct.name}</span>{" "}
                <span className="text-ink-soft">
                  {activeProduct.size}
                  {activeRange &&
                    ` · ${thb(activeRange.min)}–${thb(activeRange.max)}`}
                </span>
              </span>
              <button
                type="button"
                onClick={() => selectProduct(null)}
                aria-label="Clear product"
                className="text-ink-soft hover:text-ink"
              >
                ✕
              </button>
            </div>
          )}
          {(productResults.length > 0 || storeResults.length > 0) && (
            <ul className="border-ink/10 bg-cream mt-2 max-h-72 overflow-y-auto rounded-2xl border shadow-lg">
              {productResults.length > 0 && (
                <li className="text-ink-soft px-4 pt-2.5 pb-1 text-[11px] font-bold tracking-wider uppercase">
                  Products
                </li>
              )}
              {productResults.map((p) => (
                <li key={p.id}>
                  <button
                    type="button"
                    onClick={() => chooseProduct(p.id)}
                    className="hover:bg-cream-deep flex w-full items-center justify-between gap-2 px-4 py-2.5 text-left text-sm"
                  >
                    <span className="font-semibold">{p.name}</span>
                    <span className="text-ink-soft text-xs">
                      {p.size} · price at every pin
                    </span>
                  </button>
                </li>
              ))}
              {storeResults.length > 0 && productResults.length > 0 && (
                <li className="text-ink-soft px-4 pt-2.5 pb-1 text-[11px] font-bold tracking-wider uppercase">
                  Stores
                </li>
              )}
              {storeResults.map((s) => (
                <li key={s.id}>
                  <button
                    type="button"
                    onClick={() => {
                      selectStore(s.id);
                      setQuery("");
                    }}
                    className="hover:bg-cream-deep flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm"
                  >
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: CHAINS[s.chain].fill }}
                    />
                    {s.name}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <button
          type="button"
          onClick={() => {
            setQuery("");
            resetMap();
          }}
          aria-label="Reset the map to its starting view"
          className="border-ink/10 bg-cream/95 hover:bg-cream absolute right-14 bottom-9 z-10 flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold shadow-md"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="h-3.5 w-3.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M3 12a9 9 0 1 0 3-6.7" />
            <path d="M3 4v5h5" />
          </svg>
          Reset map
        </button>

        <div className="bg-cream/95 absolute bottom-9 left-3 z-10 flex flex-wrap items-center gap-3 rounded-full px-4 py-2 text-xs font-semibold shadow-md">
          {CHAIN_IDS.map((id) => (
            <span key={id} className="flex items-center gap-1.5">
              <span
                className="h-3 w-3 rounded-full border border-white shadow"
                style={{ backgroundColor: CHAINS[id].fill }}
              />
              {CHAINS[id].name}
            </span>
          ))}
        </div>
      </div>

      {hasStore && (
        <aside className="border-ink/10 bg-cream/95 border-t p-5 lg:h-[62vh] lg:min-h-[460px] lg:overflow-y-auto lg:border-t-0 lg:border-l">
          <StorePanel />
        </aside>
      )}
    </div>
  );
}
