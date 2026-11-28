import { CHAIN_IDS, CHAINS, DEMO_PRICES, PRODUCTS } from "@/lib/demo-data";
import { cheapestChainFor, thb } from "@/lib/pricing";

export function PriceCompare() {
  return (
    <div className="overflow-x-auto rounded-3xl border border-ink/10 bg-white/70 shadow-sm">
      <table className="w-full min-w-[560px] text-sm">
        <thead>
          <tr className="border-b border-ink/10 text-left">
            <th className="px-5 py-4 font-semibold text-ink-soft">Product</th>
            {CHAIN_IDS.map((id) => (
              <th key={id} className="px-5 py-4">
                <span className="inline-flex items-center gap-2 font-bold">
                  <span className="h-3 w-3 rounded-full" style={{ backgroundColor: CHAINS[id].fill }} />
                  {CHAINS[id].name}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {PRODUCTS.map((p) => {
            const best = cheapestChainFor(p.id);
            return (
              <tr key={p.id} className="border-b border-ink/5 last:border-0">
                <td className="px-5 py-4">
                  <p className="font-semibold">{p.name}</p>
                  <p className="text-xs text-ink-soft">
                    {p.size} · {p.category}
                  </p>
                </td>
                {CHAIN_IDS.map((id) => (
                  <td key={id} className="px-5 py-4">
                    <span
                      className={
                        id === best
                          ? "rounded-full bg-lime-pale px-3 py-1 font-bold text-lime-ink"
                          : "font-medium"
                      }
                    >
                      {thb(DEMO_PRICES[id][p.id])}
                    </span>
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
