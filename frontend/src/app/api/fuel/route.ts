import {
  askGemini,
  geminiConfigured,
  parseJsonObject,
} from "@/lib/server/gemini";

/**
 * Today's retail fuel price in Chiang Mai, looked up by Gemini with Google
 * Search. Cached in memory for 6 hours; falls back to a fixed estimate if
 * Gemini is unavailable so the quiz always works.
 */

export type FuelPrice = {
  /** THB per litre, Gasohol 95 (what most cars and motorbikes in Thailand use). */
  gasohol95: number;
  diesel: number | null;
  asOf: string;
  /** gemini-search: live Google Search result; gemini-estimate: model's own estimate. */
  source: "gemini-search" | "gemini-estimate" | "fallback";
  note: string;
  sources: { title: string; url: string }[];
};

const FALLBACK: FuelPrice = {
  gasohol95: 32.5,
  diesel: 32.9,
  asOf: "",
  source: "fallback",
  note: "Typical Thai Gasohol 95 price (live AI lookup unavailable).",
  sources: [],
};

const SIX_HOURS = 6 * 60 * 60 * 1000;
let cache: { at: number; value: FuelPrice } | null = null;
// Google Search grounding needs a billed key; after it fails, don't retry it for 6 hours.
let searchBlockedUntil = 0;

type Raw = {
  gasohol95?: number;
  diesel?: number;
  as_of?: string;
  note?: string;
};

function toFuelPrice(
  j: Raw | null,
  source: FuelPrice["source"],
  sources: FuelPrice["sources"],
): FuelPrice {
  const today = new Date().toISOString().slice(0, 10);
  const g95 = Number(j?.gasohol95);
  // Sanity check: Thai pump prices have been ฿25–฿50 for years.
  if (!j || !Number.isFinite(g95) || g95 < 20 || g95 > 60)
    throw new Error("Implausible fuel price");
  const diesel = Number(j.diesel);
  return {
    gasohol95: Math.round(g95 * 100) / 100,
    diesel:
      Number.isFinite(diesel) && diesel > 20 && diesel < 60 ? diesel : null,
    asOf: typeof j.as_of === "string" ? j.as_of.slice(0, 10) : today,
    source,
    note: typeof j.note === "string" ? j.note.slice(0, 160) : "",
    sources,
  };
}

const ASK = (today: string) =>
  `Today is ${today}. What is the retail pump price in Chiang Mai, Thailand (PTT or Bangchak), ` +
  `in Thai baht per litre, for Gasohol 95 and for Diesel (B7)?`;

/** Live price via Google Search grounding (needs a billed Gemini key). */
async function searched(): Promise<FuelPrice> {
  const today = new Date().toISOString().slice(0, 10);
  const { text, sources } = await askGemini(
    `${ASK(today)} Use Google Search. Reply with ONLY a JSON object, no other text: ` +
      `{"gasohol95": number, "diesel": number, "as_of": "YYYY-MM-DD", "note": "one short sentence naming the source"}`,
    { search: true, noBackups: true },
  );
  const p = toFuelPrice(parseJsonObject<Raw>(text), "gemini-search", sources);
  return { ...p, note: p.note || "Found by Gemini with Google Search." };
}

/** Gemini's best estimate without live search (works on the free tier). */
async function estimated(): Promise<FuelPrice> {
  const today = new Date().toISOString().slice(0, 10);
  const { text } = await askGemini(
    `${ASK(today)} Give your best estimate from what you know. "as_of" is the date your figure is from; ` +
      `"note" is one short sentence on how confident you are.`,
    {
      schema: {
        type: "object",
        properties: {
          gasohol95: { type: "number" },
          diesel: { type: "number" },
          as_of: { type: "string" },
          note: { type: "string" },
        },
        required: ["gasohol95", "diesel", "as_of", "note"],
      },
    },
  );
  const p = toFuelPrice(parseJsonObject<Raw>(text), "gemini-estimate", []);
  return { ...p, note: `Gemini estimate (no live search). ${p.note}`.trim() };
}

export async function POST() {
  if (cache && Date.now() - cache.at < SIX_HOURS)
    return Response.json(cache.value);
  if (!geminiConfigured()) return Response.json(FALLBACK);
  const attempts =
    Date.now() < searchBlockedUntil ? [estimated] : [searched, estimated];
  for (const attempt of attempts) {
    try {
      const value = await attempt();
      cache = { at: Date.now(), value };
      return Response.json(value);
    } catch (err) {
      if (attempt === searched) searchBlockedUntil = Date.now() + SIX_HOURS;
      console.error(
        `fuel ${attempt.name} failed:`,
        err instanceof Error ? err.message : err,
      );
    }
  }
  return Response.json(FALLBACK);
}
