"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useState } from "react";
import { CHAIN_IDS, CHAINS, DEMO_STORES } from "@/lib/demo-data";
import { useUi } from "@/store/ui-store";
import { StorePanel } from "@/components/store/store-panel";

const StoreMap = dynamic(() => import("./store-map"), {
  ssr: false,
  loading: () => <div className="h-full w-full animate-pulse bg-cream-deep" />,
});

export function HeroMap() {
  const mapOnly = useUi((s) => s.mapOnly);
  const setMapOnly = useUi((s) => s.setMapOnly);
  const selectStore = useUi((s) => s.selectStore);
  const [query, setQuery] = useState("");

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return DEMO_STORES.filter(
      (s) => s.name.toLowerCase().includes(q) || CHAINS[s.chain].name.toLowerCase().includes(q),
    );
  }, [query]);

  useEffect(() => {
    if (!mapOnly) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMapOnly(false);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [mapOnly, setMapOnly]);

  return (
    <div
      className={
        mapOnly
          ? "fixed inset-0 z-50 grid grid-rows-[60vh_minmax(0,1fr)] bg-cream lg:grid-cols-[1fr_380px] lg:grid-rows-1"
          : "grid overflow-hidden rounded-3xl border border-ink/10 bg-white/60 shadow-[0_24px_60px_-30px_rgba(45,42,38,0.4)] lg:grid-cols-[1fr_380px]"
      }
    >
      <div className={mapOnly ? "relative h-full" : "relative h-[62vh] min-h-[460px]"}>
        <StoreMap />

        <div className="absolute top-3 left-3 z-10 w-[min(320px,calc(100%-8rem))]">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Tops, Lotus's, Big C…"
            className="w-full rounded-full border border-ink/10 bg-cream/95 px-4 py-2.5 text-sm shadow-md outline-none placeholder:text-ink-soft focus:border-teal-ink"
          />
          {results.length > 0 && (
            <ul className="mt-2 overflow-hidden rounded-2xl border border-ink/10 bg-cream shadow-lg">
              {results.map((s) => (
                <li key={s.id}>
                  <button
                    type="button"
                    onClick={() => {
                      selectStore(s.id);
                      setQuery("");
                    }}
                    className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm hover:bg-cream-deep"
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
          onClick={() => setMapOnly(!mapOnly)}
          className="absolute top-3 right-3 z-10 rounded-full bg-ink px-4 py-2.5 text-sm font-semibold text-cream shadow-md transition hover:bg-ink/85"
        >
          {mapOnly ? "Exit map ✕" : "Map only ⤢"}
        </button>

        <div className="absolute bottom-9 left-3 z-10 flex flex-wrap items-center gap-3 rounded-full bg-cream/95 px-4 py-2 text-xs font-semibold shadow-md">
          {CHAIN_IDS.map((id) => (
            <span key={id} className="flex items-center gap-1.5">
              <span
                className="h-3 w-3 rounded-full border border-white shadow"
                style={{ backgroundColor: CHAINS[id].fill }}
              />
              {CHAINS[id].name}
            </span>
          ))}
          <span className="text-sunset-ink">· Demo pins</span>
        </div>
      </div>

      <aside
        className={
          mapOnly
            ? "h-full overflow-y-auto border-t border-ink/10 bg-cream p-5 lg:border-t-0 lg:border-l"
            : "border-t border-ink/10 bg-cream/95 p-5 lg:h-[62vh] lg:min-h-[460px] lg:overflow-y-auto lg:border-t-0 lg:border-l"
        }
      >
        <StorePanel />
      </aside>
    </div>
  );
}
