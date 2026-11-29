"use client";

import { useState } from "react";
import { CHAINS, DEMO_PRICES, STORES, PRODUCTS } from "@/lib/demo-data";
import {
  basketTotal,
  cheapestChainFor,
  priciestChainFor,
  thb,
  trendChange,
} from "@/lib/pricing";
import { googleDirectionsUrl } from "@/lib/directions";
import { formatKm, kmBetween } from "@/lib/geo";
import { TripQuiz } from "@/components/quiz/trip-quiz";
import { useLocation } from "@/store/location-store";
import { useUi } from "@/store/ui-store";

export function StorePanel() {
  const selectedStoreId = useUi((s) => s.selectedStoreId);
  const selectStore = useUi((s) => s.selectStore);
  const store = STORES.find((s) => s.id === selectedStoreId);
  const userLocation = useLocation((s) => s.location);
  const [quizOpen, setQuizOpen] = useState(false);

  if (!store) return null;

  const chain = CHAINS[store.chain];
  const total = basketTotal(
    store.chain,
    PRODUCTS.map((p) => p.id),
  );
  const storeChange = trendChange(store.chain);
  const cpiChange = trendChange("cpi");
  const hotter = storeChange > cpiChange;

  return (
    <div>
      <button
        type="button"
        onClick={() => selectStore(null)}
        className="text-ink-soft hover:text-ink text-xs font-semibold"
      >
        ← Back to map
      </button>
      <div className="mt-3">
        <span
          className="rounded-full px-3 py-1 text-xs font-bold"
          style={{ backgroundColor: chain.fill, color: chain.ink }}
        >
          {chain.name}
        </span>
      </div>
      <h2 className="font-display mt-3 text-2xl leading-tight">{store.name}</h2>
      <p className="text-ink-soft mt-1 text-xs">{store.address}</p>
      {userLocation && (
        <p className="text-ink-soft mt-1 text-xs font-semibold">
          {formatKm(kmBetween(userLocation, store))} from {userLocation.label}{" "}
          (straight line)
        </p>
      )}
      <a
        href={googleDirectionsUrl(store)}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-2 inline-block text-xs font-bold underline underline-offset-2 hover:opacity-80"
        style={{ color: chain.pin }}
      >
        Directions on Google Maps
      </a>

      <button
        type="button"
        onClick={() => setQuizOpen(true)}
        className="bg-teal-ink mt-4 flex w-full items-center justify-between gap-2 rounded-2xl px-4 py-3 text-left text-white shadow-md hover:opacity-95"
      >
        <span>
          <span className="block text-sm font-bold">Start trip quiz</span>
          <span className="block text-[11px] opacity-85">
            Worth the drive, the ride or a Grab? Ask the AI.
          </span>
        </span>
        <span className="rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-bold">
          AI · Gemini
        </span>
      </button>
      {quizOpen && (
        <TripQuiz store={store} onClose={() => setQuizOpen(false)} />
      )}

      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="border-ink/10 rounded-2xl border bg-white/70 p-3">
          <p className="text-ink-soft text-[11px] font-semibold tracking-wide uppercase">
            Full basket
          </p>
          <p className="font-display mt-1 text-2xl">{thb(total)}</p>
          <p className="text-ink-soft text-[11px]">6 identical items</p>
        </div>
        <div className="border-ink/10 rounded-2xl border bg-white/70 p-3">
          <p className="text-ink-soft text-[11px] font-semibold tracking-wide uppercase">
            6-week basket change
          </p>
          <p
            className={`font-display mt-1 text-2xl ${hotter ? "text-red-600" : "text-blue-600"}`}
          >
            {storeChange > 0 ? "+" : ""}
            {storeChange.toFixed(1)}%
          </p>
          <p
            className={`text-[11px] font-semibold ${hotter ? "text-red-600" : "text-blue-600"}`}
          >
            {hotter ? "Hotter" : "Cooler"} than CPI (+{cpiChange.toFixed(1)}%)
          </p>
        </div>
      </div>

      <ul className="divide-ink/10 mt-5 divide-y">
        {PRODUCTS.map((p) => {
          const price = DEMO_PRICES[store.chain][p.id];
          const cheapest = cheapestChainFor(p.id) === store.chain;
          const priciest = priciestChainFor(p.id) === store.chain;
          return (
            <li
              key={p.id}
              className="flex items-center justify-between py-2.5 text-sm"
            >
              <div>
                <p className="font-semibold">{p.name}</p>
                <p className="text-ink-soft text-xs">{p.size}</p>
              </div>
              <div className="text-right">
                <p className="font-bold">{thb(price)}</p>
                {cheapest && (
                  <p className="text-lime-ink text-[11px] font-semibold">
                    Cheapest
                  </p>
                )}
                {priciest && (
                  <p className="text-sunset-ink text-[11px] font-semibold">
                    Priciest
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
