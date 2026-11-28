import { CHAIN_IDS, DEMO_PRICES, DEMO_TREND, type ChainId } from "./demo-data";

export function basketTotal(chain: ChainId, items: string[]): number {
  return items.reduce((sum, id) => sum + (DEMO_PRICES[chain][id] ?? 0), 0);
}

export function cheapestChainFor(productId: string): ChainId {
  return CHAIN_IDS.reduce<ChainId>(
    (best, c) => (DEMO_PRICES[c][productId] < DEMO_PRICES[best][productId] ? c : best),
    CHAIN_IDS[0],
  );
}

export function priciestChainFor(productId: string): ChainId {
  return CHAIN_IDS.reduce<ChainId>(
    (worst, c) => (DEMO_PRICES[c][productId] > DEMO_PRICES[worst][productId] ? c : worst),
    CHAIN_IDS[0],
  );
}

export type SplitPlan = {
  assignments: { productId: string; chain: ChainId; price: number }[];
  splitTotal: number;
  bestSingle: { chain: ChainId; total: number };
  savings: number;
};

export function bestSplit(items: string[]): SplitPlan {
  const assignments = items.map((productId) => {
    const chain = cheapestChainFor(productId);
    return { productId, chain, price: DEMO_PRICES[chain][productId] };
  });
  const splitTotal = assignments.reduce((sum, a) => sum + a.price, 0);
  const bestSingle = CHAIN_IDS.map((chain) => ({ chain, total: basketTotal(chain, items) })).reduce(
    (a, b) => (b.total < a.total ? b : a),
  );
  return { assignments, splitTotal, bestSingle, savings: bestSingle.total - splitTotal };
}

export function trendChange(series: ChainId | "cpi"): number {
  const first = DEMO_TREND[0][series];
  const last = DEMO_TREND[DEMO_TREND.length - 1][series];
  return ((last - first) / first) * 100;
}

export function thb(n: number): string {
  return `฿${Number.isInteger(n) ? n.toFixed(0) : n.toFixed(2)}`;
}
