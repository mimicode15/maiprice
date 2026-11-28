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

export type DemoStore = {
  id: string;
  chain: ChainId;
  name: string;
  lat: number;
  lng: number;
};

// DEMO pin positions: 10 random points per chain within ~2.5 km of the Old City, 10 of them inside the
// Old City moat (Arak / Moon Muang / Bumrung Buri / Sri Phum roads). NOT real branch locations.
export const DEMO_STORES: DemoStore[] = [
  {
    id: "tops-01",
    chain: "tops",
    name: "Tops · Demo pin 1",
    lat: 18.7866,
    lng: 98.9832,
  },
  {
    id: "tops-02",
    chain: "tops",
    name: "Tops · Demo pin 2",
    lat: 18.7876,
    lng: 98.991,
  },
  {
    id: "tops-03",
    chain: "tops",
    name: "Tops · Demo pin 3",
    lat: 18.8112,
    lng: 98.9863,
  },
  {
    id: "tops-04",
    chain: "tops",
    name: "Tops · Demo pin 4",
    lat: 18.7904,
    lng: 98.9924,
  },
  {
    id: "tops-05",
    chain: "tops",
    name: "Tops · Demo pin 5",
    lat: 18.7742,
    lng: 98.9886,
  },
  {
    id: "tops-06",
    chain: "tops",
    name: "Tops · Demo pin 6",
    lat: 18.7965,
    lng: 99.0026,
  },
  {
    id: "tops-07",
    chain: "tops",
    name: "Tops · Demo pin 7",
    lat: 18.7697,
    lng: 98.9782,
  },
  {
    id: "tops-08",
    chain: "tops",
    name: "Tops · Demo pin 8",
    lat: 18.7695,
    lng: 99.0035,
  },
  {
    id: "tops-09",
    chain: "tops",
    name: "Tops · Demo pin 9",
    lat: 18.7997,
    lng: 98.9651,
  },
  {
    id: "tops-10",
    chain: "tops",
    name: "Tops · Demo pin 10",
    lat: 18.8141,
    lng: 99.0112,
  },

  {
    id: "topsdaily-01",
    chain: "topsdaily",
    name: "Tops Daily · Demo pin 1",
    lat: 18.7902,
    lng: 98.9823,
  },
  {
    id: "topsdaily-02",
    chain: "topsdaily",
    name: "Tops Daily · Demo pin 2",
    lat: 18.7889,
    lng: 98.9855,
  },
  {
    id: "topsdaily-03",
    chain: "topsdaily",
    name: "Tops Daily · Demo pin 3",
    lat: 18.7977,
    lng: 98.9938,
  },
  {
    id: "topsdaily-04",
    chain: "topsdaily",
    name: "Tops Daily · Demo pin 4",
    lat: 18.7729,
    lng: 98.9638,
  },
  {
    id: "topsdaily-05",
    chain: "topsdaily",
    name: "Tops Daily · Demo pin 5",
    lat: 18.7914,
    lng: 98.966,
  },
  {
    id: "topsdaily-06",
    chain: "topsdaily",
    name: "Tops Daily · Demo pin 6",
    lat: 18.7745,
    lng: 98.9751,
  },
  {
    id: "topsdaily-07",
    chain: "topsdaily",
    name: "Tops Daily · Demo pin 7",
    lat: 18.7665,
    lng: 98.9862,
  },
  {
    id: "topsdaily-08",
    chain: "topsdaily",
    name: "Tops Daily · Demo pin 8",
    lat: 18.787,
    lng: 99.0051,
  },
  {
    id: "topsdaily-09",
    chain: "topsdaily",
    name: "Tops Daily · Demo pin 9",
    lat: 18.791,
    lng: 98.995,
  },
  {
    id: "topsdaily-10",
    chain: "topsdaily",
    name: "Tops Daily · Demo pin 10",
    lat: 18.79,
    lng: 98.9961,
  },

  {
    id: "bigc-01",
    chain: "bigc",
    name: "Big C · Demo pin 1",
    lat: 18.7836,
    lng: 98.9871,
  },
  {
    id: "bigc-02",
    chain: "bigc",
    name: "Big C · Demo pin 2",
    lat: 18.7879,
    lng: 98.9769,
  },
  {
    id: "bigc-03",
    chain: "bigc",
    name: "Big C · Demo pin 3",
    lat: 18.8149,
    lng: 99.0128,
  },
  {
    id: "bigc-04",
    chain: "bigc",
    name: "Big C · Demo pin 4",
    lat: 18.807,
    lng: 98.9984,
  },
  {
    id: "bigc-05",
    chain: "bigc",
    name: "Big C · Demo pin 5",
    lat: 18.7808,
    lng: 98.9745,
  },
  {
    id: "bigc-06",
    chain: "bigc",
    name: "Big C · Demo pin 6",
    lat: 18.7795,
    lng: 98.9665,
  },
  {
    id: "bigc-07",
    chain: "bigc",
    name: "Big C · Demo pin 7",
    lat: 18.8033,
    lng: 98.983,
  },
  {
    id: "bigc-08",
    chain: "bigc",
    name: "Big C · Demo pin 8",
    lat: 18.8073,
    lng: 98.9823,
  },
  {
    id: "bigc-09",
    chain: "bigc",
    name: "Big C · Demo pin 9",
    lat: 18.8129,
    lng: 99.0054,
  },
  {
    id: "bigc-10",
    chain: "bigc",
    name: "Big C · Demo pin 10",
    lat: 18.765,
    lng: 98.9735,
  },

  {
    id: "bigcmini-01",
    chain: "bigcmini",
    name: "Big C Mini · Demo pin 1",
    lat: 18.7834,
    lng: 98.9863,
  },
  {
    id: "bigcmini-02",
    chain: "bigcmini",
    name: "Big C Mini · Demo pin 2",
    lat: 18.7838,
    lng: 98.9825,
  },
  {
    id: "bigcmini-03",
    chain: "bigcmini",
    name: "Big C Mini · Demo pin 3",
    lat: 18.8105,
    lng: 98.9865,
  },
  {
    id: "bigcmini-04",
    chain: "bigcmini",
    name: "Big C Mini · Demo pin 4",
    lat: 18.814,
    lng: 98.9829,
  },
  {
    id: "bigcmini-05",
    chain: "bigcmini",
    name: "Big C Mini · Demo pin 5",
    lat: 18.7687,
    lng: 98.9945,
  },
  {
    id: "bigcmini-06",
    chain: "bigcmini",
    name: "Big C Mini · Demo pin 6",
    lat: 18.8039,
    lng: 98.9765,
  },
  {
    id: "bigcmini-07",
    chain: "bigcmini",
    name: "Big C Mini · Demo pin 7",
    lat: 18.7694,
    lng: 98.9796,
  },
  {
    id: "bigcmini-08",
    chain: "bigcmini",
    name: "Big C Mini · Demo pin 8",
    lat: 18.8132,
    lng: 99.0009,
  },
  {
    id: "bigcmini-09",
    chain: "bigcmini",
    name: "Big C Mini · Demo pin 9",
    lat: 18.7709,
    lng: 98.9753,
  },
  {
    id: "bigcmini-10",
    chain: "bigcmini",
    name: "Big C Mini · Demo pin 10",
    lat: 18.7701,
    lng: 98.966,
  },

  {
    id: "lotus-01",
    chain: "lotus",
    name: "Lotus's · Demo pin 1",
    lat: 18.7877,
    lng: 98.9906,
  },
  {
    id: "lotus-02",
    chain: "lotus",
    name: "Lotus's · Demo pin 2",
    lat: 18.8049,
    lng: 98.9719,
  },
  {
    id: "lotus-03",
    chain: "lotus",
    name: "Lotus's · Demo pin 3",
    lat: 18.793,
    lng: 98.9854,
  },
  {
    id: "lotus-04",
    chain: "lotus",
    name: "Lotus's · Demo pin 4",
    lat: 18.7745,
    lng: 98.9996,
  },
  {
    id: "lotus-05",
    chain: "lotus",
    name: "Lotus's · Demo pin 5",
    lat: 18.7715,
    lng: 98.9952,
  },
  {
    id: "lotus-06",
    chain: "lotus",
    name: "Lotus's · Demo pin 6",
    lat: 18.7708,
    lng: 98.984,
  },
  {
    id: "lotus-07",
    chain: "lotus",
    name: "Lotus's · Demo pin 7",
    lat: 18.7756,
    lng: 98.9765,
  },
  {
    id: "lotus-08",
    chain: "lotus",
    name: "Lotus's · Demo pin 8",
    lat: 18.8135,
    lng: 99.0032,
  },
  {
    id: "lotus-09",
    chain: "lotus",
    name: "Lotus's · Demo pin 9",
    lat: 18.7802,
    lng: 99.0072,
  },
  {
    id: "lotus-10",
    chain: "lotus",
    name: "Lotus's · Demo pin 10",
    lat: 18.7755,
    lng: 98.9827,
  },

  {
    id: "lotusgofresh-01",
    chain: "lotusgofresh",
    name: "Lotus's Go Fresh · Demo pin 1",
    lat: 18.7844,
    lng: 98.984,
  },
  {
    id: "lotusgofresh-02",
    chain: "lotusgofresh",
    name: "Lotus's Go Fresh · Demo pin 2",
    lat: 18.7899,
    lng: 98.9919,
  },
  {
    id: "lotusgofresh-03",
    chain: "lotusgofresh",
    name: "Lotus's Go Fresh · Demo pin 3",
    lat: 18.8077,
    lng: 98.9951,
  },
  {
    id: "lotusgofresh-04",
    chain: "lotusgofresh",
    name: "Lotus's Go Fresh · Demo pin 4",
    lat: 18.77,
    lng: 99.0125,
  },
  {
    id: "lotusgofresh-05",
    chain: "lotusgofresh",
    name: "Lotus's Go Fresh · Demo pin 5",
    lat: 18.7757,
    lng: 98.9759,
  },
  {
    id: "lotusgofresh-06",
    chain: "lotusgofresh",
    name: "Lotus's Go Fresh · Demo pin 6",
    lat: 18.8036,
    lng: 98.9794,
  },
  {
    id: "lotusgofresh-07",
    chain: "lotusgofresh",
    name: "Lotus's Go Fresh · Demo pin 7",
    lat: 18.7798,
    lng: 98.9667,
  },
  {
    id: "lotusgofresh-08",
    chain: "lotusgofresh",
    name: "Lotus's Go Fresh · Demo pin 8",
    lat: 18.7695,
    lng: 98.9921,
  },
  {
    id: "lotusgofresh-09",
    chain: "lotusgofresh",
    name: "Lotus's Go Fresh · Demo pin 9",
    lat: 18.7772,
    lng: 98.9931,
  },
  {
    id: "lotusgofresh-10",
    chain: "lotusgofresh",
    name: "Lotus's Go Fresh · Demo pin 10",
    lat: 18.7836,
    lng: 98.9857,
  },

  {
    id: "rimping-01",
    chain: "rimping",
    name: "Rimping · Demo pin 1",
    lat: 18.7893,
    lng: 98.9859,
  },
  {
    id: "rimping-02",
    chain: "rimping",
    name: "Rimping · Demo pin 2",
    lat: 18.813,
    lng: 98.9872,
  },
  {
    id: "rimping-03",
    chain: "rimping",
    name: "Rimping · Demo pin 3",
    lat: 18.7937,
    lng: 99.0063,
  },
  {
    id: "rimping-04",
    chain: "rimping",
    name: "Rimping · Demo pin 4",
    lat: 18.7741,
    lng: 98.9707,
  },
  {
    id: "rimping-05",
    chain: "rimping",
    name: "Rimping · Demo pin 5",
    lat: 18.8104,
    lng: 99.0039,
  },
  {
    id: "rimping-06",
    chain: "rimping",
    name: "Rimping · Demo pin 6",
    lat: 18.7775,
    lng: 98.9725,
  },
  {
    id: "rimping-07",
    chain: "rimping",
    name: "Rimping · Demo pin 7",
    lat: 18.802,
    lng: 99.01,
  },
  {
    id: "rimping-08",
    chain: "rimping",
    name: "Rimping · Demo pin 8",
    lat: 18.7748,
    lng: 99.0105,
  },
  {
    id: "rimping-09",
    chain: "rimping",
    name: "Rimping · Demo pin 9",
    lat: 18.8091,
    lng: 98.9932,
  },
  {
    id: "rimping-10",
    chain: "rimping",
    name: "Rimping · Demo pin 10",
    lat: 18.7861,
    lng: 98.9682,
  },
];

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

// DEMO prices in THB. Placeholders for layout only, NOT real shelf prices.
export const DEMO_PRICES: Record<ChainId, Record<string, number>> = {
  tops: {
    mama: 7,
    nescafe: 129,
    coke: 30,
    colgate: 69,
    sunsilk: 119,
    downy: 59,
  },
  topsdaily: {
    mama: 7.5,
    nescafe: 135,
    coke: 32,
    colgate: 72,
    sunsilk: 125,
    downy: 62,
  },
  bigc: {
    mama: 6.5,
    nescafe: 124,
    coke: 27,
    colgate: 62,
    sunsilk: 115,
    downy: 55,
  },
  bigcmini: {
    mama: 7,
    nescafe: 129,
    coke: 29,
    colgate: 66,
    sunsilk: 122,
    downy: 58,
  },
  lotus: {
    mama: 6,
    nescafe: 119,
    coke: 28,
    colgate: 65,
    sunsilk: 125,
    downy: 52,
  },
  lotusgofresh: {
    mama: 6.5,
    nescafe: 126,
    coke: 30,
    colgate: 68,
    sunsilk: 129,
    downy: 56,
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

export const DEMO_LABEL =
  "Demo data: every price, pin and index on this page is a placeholder for layout only.";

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
  // Recent change between -6% and +6%, never exactly 0.
  let change = Math.round((rand() * 12 - 6) * 10) / 10;
  if (change === 0) change = 0.4;
  return { price, change };
}

// DEMO: productId -> storeId -> price at that pin.
export const DEMO_PIN_PRICES: Record<string, Record<string, PinPrice>> = {
  snickers: Object.fromEntries(
    DEMO_STORES.map((s) => [s.id, mockSnickersPrice(s.id, s.chain)]),
  ),
};
