"use client";

import { CHAINS, DEMO_LABEL, DEMO_PRICES, DEMO_STORES, PRODUCTS } from "@/lib/demo-data";
import { basketTotal, cheapestChainFor, priciestChainFor, thb, trendChange } from "@/lib/pricing";
import { useUi } from "@/store/ui-store";

export function StorePanel() {
  const selectedStoreId = useUi((s) => s.selectedStoreId);
  const selectStore = useUi((s) => s.selectStore);
  const store = DEMO_STORES.find((s) => s.id === selectedStoreId);

  if (!store) {
    return (
      <div>
        <p className="text-xs font-bold tracking-[0.2em] text-teal-ink uppercase">Stores</p>
        <h2 className="mt-2 font-display text-2xl">Tap a pin</h2>
        <p className="mt-2 text-sm text-ink-soft">Or pick a store to see its basket prices.</p>
        <ul className="mt-5 space-y-2">
          {DEMO_STORES.map((s) => (
            <li key={s.id}>
              <button
                type="button"
                onClick={() => selectStore(s.id)}
                className="flex w-full items-center justify-between rounded-2xl border border-ink/10 bg-white/70 px-4 py-3 text-left text-sm font-medium transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <span className="flex items-center gap-2">
                  <span
                    className="h-3 w-3 rounded-full"
                    style={{ backgroundColor: CHAINS[s.chain].fill }}
                  />
                  {s.name}
                </span>
                <span aria-hidden>→</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    );
  }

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
        className="text-xs font-semibold text-ink-soft hover:text-ink"
      >
        ← All stores
      </button>
      <div className="mt-3">
        <span
          className="rounded-full px-3 py-1 text-xs font-bold"
          style={{ backgroundColor: chain.fill, color: chain.ink }}
        >
          {chain.name}
        </span>
      </div>
      <h2 className="mt-3 font-display text-2xl leading-tight">{store.name}</h2>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="rounded-2xl border border-ink/10 bg-white/70 p-3">
          <p className="text-[11px] font-semibold tracking-wide text-ink-soft uppercase">Full basket</p>
          <p className="mt-1 font-display text-2xl">{thb(total)}</p>
          <p className="text-[11px] text-ink-soft">6 identical items</p>
        </div>
        <div className={`rounded-2xl p-3 ${hotter ? "bg-sunset/35" : "bg-lime-pale/50"}`}>
          <p className="text-[11px] font-semibold tracking-wide text-ink-soft uppercase">vs Northern CPI</p>
          <p className="mt-1 font-display text-2xl">+{storeChange.toFixed(1)}%</p>
          <p className={`text-[11px] font-semibold ${hotter ? "text-sunset-ink" : "text-lime-ink"}`}>
            CPI +{cpiChange.toFixed(1)}% · {hotter ? "running hotter" : "keeping pace"}
          </p>
        </div>
      </div>

      <ul className="mt-5 divide-y divide-ink/10">
        {PRODUCTS.map((p) => {
          const price = DEMO_PRICES[store.chain][p.id];
          const cheapest = cheapestChainFor(p.id) === store.chain;
          const priciest = priciestChainFor(p.id) === store.chain;
          return (
            <li key={p.id} className="flex items-center justify-between py-2.5 text-sm">
              <div>
                <p className="font-semibold">{p.name}</p>
                <p className="text-xs text-ink-soft">{p.size}</p>
              </div>
              <div className="text-right">
                <p className="font-bold">{thb(price)}</p>
                {cheapest && <p className="text-[11px] font-semibold text-lime-ink">Cheapest</p>}
                {priciest && <p className="text-[11px] font-semibold text-sunset-ink">Priciest</p>}
              </div>
            </li>
          );
        })}
      </ul>

      <p className="mt-4 rounded-xl bg-sunset/25 px-3 py-2 text-[11px] font-medium text-sunset-ink">
        {DEMO_LABEL}
      </p>
    </div>
  );
}
