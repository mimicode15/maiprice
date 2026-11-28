"use client";

import { CHAIN_IDS, CHAINS, PRODUCTS } from "@/lib/demo-data";
import { basketTotal, bestSplit, thb } from "@/lib/pricing";
import { useBasket } from "@/store/basket-store";

export function BasketBuilder() {
  const items = useBasket((s) => s.items);
  const toggle = useBasket((s) => s.toggle);
  const totals = CHAIN_IDS.map((chain) => ({ chain, total: basketTotal(chain, items) }));
  const max = Math.max(...totals.map((t) => t.total), 1);
  const plan = items.length > 0 ? bestSplit(items) : null;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
      <div className="rounded-3xl border border-ink/10 bg-white/70 p-6">
        <p className="text-sm font-semibold text-ink-soft">Tick what you actually buy</p>
        <ul className="mt-4 grid gap-2">
          {PRODUCTS.map((p) => {
            const on = items.includes(p.id);
            return (
              <li key={p.id}>
                <button
                  type="button"
                  onClick={() => toggle(p.id)}
                  aria-pressed={on}
                  className={`flex w-full items-center gap-3 rounded-2xl border px-4 py-3 text-left text-sm transition ${
                    on ? "border-teal-ink/40 bg-teal-pale/40" : "border-ink/10 bg-cream hover:border-ink/25"
                  }`}
                >
                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded-md border text-[11px] font-bold ${
                      on ? "border-teal-ink bg-teal-ink text-cream" : "border-ink/30"
                    }`}
                  >
                    {on ? "✓" : ""}
                  </span>
                  <span className="flex-1">
                    <span className="font-semibold">{p.name}</span>{" "}
                    <span className="text-ink-soft">· {p.size}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="rounded-3xl border border-ink/10 bg-white/70 p-6">
        <p className="text-sm font-semibold text-ink-soft">Your basket at each chain</p>
        <div className="mt-4 space-y-3">
          {totals.map((t) => (
            <div key={t.chain}>
              <div className="flex justify-between text-sm font-semibold">
                <span>{CHAINS[t.chain].name}</span>
                <span>{thb(t.total)}</span>
              </div>
              <div className="mt-1 h-3 overflow-hidden rounded-full bg-cream-deep">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${(t.total / max) * 100}%`, backgroundColor: CHAINS[t.chain].fill }}
                />
              </div>
            </div>
          ))}
        </div>

        {plan ? (
          <div className="mt-6 rounded-2xl bg-lime-pale/50 p-5">
            <p className="text-xs font-bold tracking-[0.2em] text-lime-ink uppercase">Best split</p>
            <p className="mt-2 font-display text-2xl">Save {thb(plan.savings)} per trip</p>
            <p className="mt-1 text-sm text-ink-soft">
              compared with buying everything at {CHAINS[plan.bestSingle.chain].name} (
              {thb(plan.bestSingle.total)})
            </p>
            <ul className="mt-3 space-y-1 text-sm">
              {plan.assignments.map((a) => {
                const product = PRODUCTS.find((x) => x.id === a.productId);
                return (
                  <li key={a.productId} className="flex justify-between gap-4">
                    <span>{product?.name}</span>
                    <span className="font-semibold whitespace-nowrap">
                      {CHAINS[a.chain].name} · {thb(a.price)}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        ) : (
          <p className="mt-6 text-sm text-ink-soft">Tick at least one product to see your best split.</p>
        )}
      </div>
    </div>
  );
}
