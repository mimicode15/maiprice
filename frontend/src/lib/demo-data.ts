export type ChainId = "tops" | "lotus" | "bigc";

export const CHAIN_IDS: ChainId[] = ["tops", "lotus", "bigc"];

export const CHAINS: Record<ChainId, { name: string; fill: string; ink: string }> = {
  tops: { name: "Tops", fill: "#F7B98B", ink: "#A9521E" },
  lotus: { name: "Lotus's", fill: "#8FD3CC", ink: "#1D6F68" },
  bigc: { name: "Big C", fill: "#C6EC7A", ink: "#4A7F12" },
};

export type DemoStore = {
  id: string;
  chain: ChainId;
  name: string;
  lat: number;
  lng: number;
};

// DEMO pin positions around central Chiang Mai. NOT real branch locations.
export const DEMO_STORES: DemoStore[] = [
  { id: "tops-a", chain: "tops", name: "Tops · Demo pin A", lat: 18.8005, lng: 98.9672 },
  { id: "tops-b", chain: "tops", name: "Tops · Demo pin B", lat: 18.8072, lng: 99.0181 },
  { id: "lotus-a", chain: "lotus", name: "Lotus's · Demo pin A", lat: 18.8115, lng: 98.9985 },
  { id: "lotus-b", chain: "lotus", name: "Lotus's · Demo pin B", lat: 18.7702, lng: 98.9761 },
  { id: "lotus-c", chain: "lotus", name: "Lotus's · Demo pin C", lat: 18.7841, lng: 99.0125 },
  { id: "bigc-a", chain: "bigc", name: "Big C · Demo pin A", lat: 18.7965, lng: 98.9845 },
  { id: "bigc-b", chain: "bigc", name: "Big C · Demo pin B", lat: 18.775, lng: 99.001 },
];

export type Product = {
  id: string;
  name: string;
  size: string;
  category: "Pantry" | "Drinks" | "Personal care" | "Household";
};

export const PRODUCTS: Product[] = [
  { id: "mama", name: "Mama Tom Yum Koong", size: "55 g", category: "Pantry" },
  { id: "nescafe", name: "Nescafé Red Cup 3in1", size: "27 sticks", category: "Drinks" },
  { id: "coke", name: "Coca-Cola", size: "1.25 L", category: "Drinks" },
  { id: "colgate", name: "Colgate Great Regular Flavor", size: "150 g", category: "Personal care" },
  { id: "sunsilk", name: "Sunsilk shampoo", size: "size TBC", category: "Personal care" },
  { id: "downy", name: "Downy refill", size: "500 ml", category: "Household" },
];

// DEMO prices in THB. Placeholders for layout only, NOT real shelf prices.
export const DEMO_PRICES: Record<ChainId, Record<string, number>> = {
  tops: { mama: 7, nescafe: 129, coke: 30, colgate: 69, sunsilk: 119, downy: 59 },
  lotus: { mama: 6, nescafe: 119, coke: 28, colgate: 65, sunsilk: 125, downy: 52 },
  bigc: { mama: 6.5, nescafe: 124, coke: 27, colgate: 62, sunsilk: 115, downy: 55 },
};

export type TrendPoint = { week: string } & Record<ChainId | "cpi", number>;

// DEMO index, week 1 = 100. NOT real CPI or real store data.
export const DEMO_TREND: TrendPoint[] = [
  { week: "W1", tops: 100, lotus: 100, bigc: 100, cpi: 100 },
  { week: "W2", tops: 100.8, lotus: 100.2, bigc: 100.4, cpi: 100.3 },
  { week: "W3", tops: 101.5, lotus: 100.5, bigc: 100.6, cpi: 100.5 },
  { week: "W4", tops: 102.1, lotus: 100.9, bigc: 101.3, cpi: 100.8 },
  { week: "W5", tops: 102.9, lotus: 101.1, bigc: 101.8, cpi: 101.0 },
  { week: "W6", tops: 103.6, lotus: 101.4, bigc: 102.0, cpi: 101.2 },
];

export const DEMO_LABEL =
  "Demo data: every price, pin and index on this page is a placeholder for layout only.";
