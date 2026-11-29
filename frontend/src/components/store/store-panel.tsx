"use client";

import {
  CHAINS,
  DEMO_LABEL,
  DEMO_PRICES,
  STORES,
  PRODUCTS,
} from "@/lib/demo-data";
import {
  basketTotal,
  cheapestChainFor,
  priciestChainFor,
  thb,
  trendChange,
} from "@/lib/pricing";
import { googleDirectionsUrl } from "@/lib/directions";
import { useUi } from "@/store/ui-store";

export function StorePanel() {
  const selectedStoreId = useUi((s) => s.selectedStoreId);
  const selectStore = useUi((s) => s.selectStore);
  const store = STORES.find((s) => s.id === selectedStoreId);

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
      <a
        href={googleDirectionsUrl(store.lat, store.lng)}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-3 inline-block rounded-full px-4 py-2 text-xs font-bold text-white"
        style={{ backgroundColor: chain.pin }}
      >
        Directions on Google Maps ↗
      </a>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="border-ink/10 rounded-2xl border bg-white/70 p-3">
          <p className="text-ink-soft text-[11px] font-semibold tracking-wide uppercase">
            Full basket
          </p>
          <p className="font-display mt-1 text-2xl">{thb(total)}</p>
          <p className="text-ink-soft text-[11px]">6 identical items</p>
        </div>
        <div
          className={`rounded-2xl p-3 ${hotter ? "bg-sunset/35" : "bg-lime-pale/50"}`}
        >
          <p className="text-ink-soft text-[11px] font-semibold tracking-wide uppercase">
            vs Northern CPI
          </p>
          <p className="font-display mt-1 text-2xl">
            +{storeChange.toFixed(1)}%
          </p>
          <p
            className={`text-[11px] font-semibold ${hotter ? "text-sunset-ink" : "text-lime-ink"}`}
          >
            CPI +{cpiChange.toFixed(1)}% ·{" "}
            {hotter ? "running hotter" : "keeping pace"}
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

      <p className="bg-sunset/25 text-sunset-ink mt-4 rounded-xl px-3 py-2 text-[11px] font-medium">
        {DEMO_LABEL}
      </p>
    </div>
  );
}
