import { STORES } from "./stores.generated";

export type ChainId =
  | "tops"
  | "topsdaily"
  | "bigc"
  | "bigcmini"
  | "lotus"
  | "lotusgofresh"
  | "rimping";

export const CHAIN_IDS: ChainId[] = [
  "tops",
  "topsdaily",
  "bigc",
  "bigcmini",
  "lotus",
  "lotusgofresh",
  "rimping",
];

// fill = soft UI colour, ink = dark text/line colour, pin = strong map-pin colour.
// short = letters shown inside the map pin.
export const CHAINS: Record<
  ChainId,
  { name: string; short: string; fill: string; ink: string; pin: string }
> = {
  tops: {
    name: "Tops",
    short: "T",
    fill: "#F7B98B",
    ink: "#A9521E",
    pin: "#F2924F",
  },
  topsdaily: {
    name: "Tops Daily",
    short: "TD",
    fill: "#F9A8B8",
    ink: "#A3243F",
    pin: "#E8546F",
  },
  bigc: {
    name: "Big C",
    short: "B",
    fill: "#C6EC7A",
    ink: "#4A7F12",
    pin: "#8CC63F",
  },
  bigcmini: {
    name: "Big C Mini",
    short: "BM",
    fill: "#FBE38A",
    ink: "#8A6A00",
    pin: "#E8C21E",
  },
  lotus: {
    name: "Lotus's",
    short: "L",
    fill: "#8FD3CC",
    ink: "#1D6F68",
    pin: "#3FB8AC",
  },
  lotusgofresh: {
    name: "Lotus's Go Fresh",
    short: "LF",
    fill: "#A7CCF5",
    ink: "#1F5C9E",
    pin: "#4A90D9",
  },
  rimping: {
    name: "Rimping",
    short: "R",
    fill: "#CDB8F0",
    ink: "#5B3A9A",
    pin: "#8E63D2",
  },
};

export type Store = {
  id: string;
  chain: ChainId;
  name: string;
  lat: number;
  lng: number;
  address: string;
  /** Store's Google Maps listing name; directions search this, not raw coordinates. */
  googleQuery: string;
  /** true once someone has checked the pin on Google Maps (verify_stores.py). */
  verified: boolean;
};

// Real store locations from OpenStreetMap, generated from backend/data/stores.csv.
// Edit that CSV and run backend/scripts/build_frontend_stores.py; never edit by hand.
export { STORES };

export type Product = {
  id: string;
  name: string;
  size: string;
  category: "Pantry" | "Drinks" | "Personal care" | "Household";
};

export const PRODUCTS: Product[] = [
  { id: "mama", name: "Mama Tom Yum Koong", size: "55 g", category: "Pantry" },
  {
    id: "nescafe",
    name: "Nescafé Red Cup 3in1",
    size: "27 sticks",
    category: "Drinks",
  },
  { id: "coke", name: "Coca-Cola", size: "1.25 L", category: "Drinks" },
  {
    id: "colgate",
    name: "Colgate Great Regular Flavor",
    size: "150 g",
    category: "Personal care",
  },
  {
    id: "sunsilk",
    name: "Sunsilk shampoo",
    size: "size TBC",
    category: "Personal care",
  },
  { id: "downy", name: "Downy refill", size: "500 ml", category: "Household" },
];

// Mock prices in whole baht (not real shelf prices). Every product, the
// basket total and the Snickers map prices rank the chains the same way:
// Lotus's < Big C < Lotus's Go Fresh < Big C Mini < Tops < Tops Daily < Rimping.
export const DEMO_PRICES: Record<ChainId, Record<string, number>> = {
  tops: {
    mama: 7,
    nescafe: 129,
    coke: 30,
    colgate: 69,
    sunsilk: 123,
    downy: 59,
  },
  topsdaily: {
    mama: 7,
    nescafe: 135,
    coke: 32,
    colgate: 72,
    sunsilk: 127,
    downy: 62,
  },
  bigc: {
    mama: 7,
    nescafe: 122,
    coke: 28,
    colgate: 64,
    sunsilk: 117,
    downy: 54,
  },
  bigcmini: {
    mama: 7,
    nescafe: 127,
    coke: 29,
    colgate: 67,
    sunsilk: 121,
    downy: 57,
  },
  lotus: {
    mama: 6,
    nescafe: 119,
    coke: 27,
    colgate: 62,
    sunsilk: 115,
    downy: 52,
  },
  lotusgofresh: {
    mama: 7,
    nescafe: 125,
    coke: 29,
    colgate: 66,
    sunsilk: 119,
    downy: 55,
  },
  rimping: {
    mama: 8,
    nescafe: 139,
    coke: 33,
    colgate: 75,
    sunsilk: 135,
    downy: 65,
  },
};

export type TrendPoint = { week: string } & Record<ChainId | "cpi", number>;

// DEMO index, week 1 = 100. NOT real CPI or real store data.
export const DEMO_TREND: TrendPoint[] = [
  {
    week: "W1",
    tops: 100,
    topsdaily: 100,
    bigc: 100,
    bigcmini: 100,
    lotus: 100,
    lotusgofresh: 100,
    rimping: 100,
    cpi: 100,
  },
  {
    week: "W2",
    tops: 100.8,
    topsdaily: 101.0,
    bigc: 100.4,
    bigcmini: 100.6,
    lotus: 100.1,
    lotusgofresh: 100.2,
    rimping: 100.9,
    cpi: 100.3,
  },
  {
    week: "W3",
    tops: 101.5,
    topsdaily: 101.9,
    bigc: 100.6,
    bigcmini: 101.1,
    lotus: 100.3,
    lotusgofresh: 100.4,
    rimping: 101.6,
    cpi: 100.5,
  },
  {
    week: "W4",
    tops: 102.1,
    topsdaily: 102.6,
    bigc: 101.3,
    bigcmini: 101.7,
    lotus: 100.5,
    lotusgofresh: 100.6,
    rimping: 102.2,
    cpi: 100.8,
  },
  {
    week: "W5",
    tops: 102.9,
    topsdaily: 103.4,
    bigc: 101.8,
    bigcmini: 102.3,
    lotus: 100.7,
    lotusgofresh: 100.8,
    rimping: 102.7,
    cpi: 101.0,
  },
  {
    week: "W6",
    tops: 103.6,
    topsdaily: 104.2,
    bigc: 102.0,
    bigcmini: 102.8,
    lotus: 100.9,
    lotusgofresh: 101.0,
    rimping: 103.3,
    cpi: 101.2,
  },
];

// ---------- Map product search ----------

export type SearchProduct = { id: string; name: string; size: string };

// Products you can type into the map search. Only Snickers is mocked for now.
export const SEARCH_PRODUCTS: SearchProduct[] = [
  { id: "snickers", name: "Snickers", size: "51 g bar" },
];

/** Price at one pin, plus its recent change in percent (positive = rising). */
export type PinPrice = { price: number; change: number };

// DEMO Snickers base price per chain, all within ฿35 ±20% (฿28–฿42).
// Chains differ clearly; branches of the same chain only wobble a little.
const SNICKERS_BASE: Record<ChainId, number> = {
  lotus: 29,
  bigc: 31,
  lotusgofresh: 33.5,
  bigcmini: 35.5,
  tops: 37.5,
  topsdaily: 40,
  rimping: 41.5,
};

// Small deterministic PRNG so every reload shows the same mock numbers.
function seededRandom(seed: string): () => number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++)
    h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  return () => {
    h = (h + 0x6d2b79f5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function mockSnickersPrice(storeId: string, chain: ChainId): PinPrice {
  const rand = seededRandom(`snickers:${storeId}`);
  // ±฿0.50 branch variation, rounded to whole baht, kept inside the ±20% band (฿28–฿42).
  const raw = SNICKERS_BASE[chain] + (rand() - 0.5);
  const price = Math.min(42, Math.max(28, Math.round(raw)));
  // Recent change follows the chain's 6-week basket trend (Trends section)
  // within ±1.5 points, so pins never contradict the hotter/cooler story.
  const first = DEMO_TREND[0][chain];
  const last = DEMO_TREND[DEMO_TREND.length - 1][chain];
  const chainTrend = ((last - first) / first) * 100;
  let change = Math.round((chainTrend + (rand() * 3 - 1.5)) * 10) / 10;
  if (change === 0) change = 0.1;
  return { price, change };
}

// DEMO: productId -> storeId -> price at that pin.
export const DEMO_PIN_PRICES: Record<string, Record<string, PinPrice>> = {
  snickers: Object.fromEntries(
    STORES.map((s) => [s.id, mockSnickersPrice(s.id, s.chain)]),
  ),
};
