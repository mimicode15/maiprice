import { aiConfigured, askAI, parseJsonObject } from "@/lib/server/ai";

/**
 * Today's retail fuel price in Chiang Mai, looked up by AI with a web
 * Search. Cached in memory for 6 hours; falls back to a fixed estimate if
 * the AI is unavailable so the quiz always works.
 */

export type FuelPrice = {
  /** THB per litre, Gasohol 95 (what most cars and motorbikes in Thailand use). */
  gasohol95: number;
  diesel: number | null;
  asOf: string;
  /** ai-search: live web search result; ai-estimate: the model's own estimate. */
  source: "ai-search" | "ai-estimate" | "fallback";
  note: string;
  sources: { title: string; url: string }[];
};

const FALLBACK: FuelPrice = {
  gasohol95: 37.5,
  diesel: 33,
  asOf: "",
  source: "fallback",
  note: "Typical Thai Gasohol 95 price.",
  sources: [],
};

const SIX_HOURS = 6 * 60 * 60 * 1000;
let cache: { at: number; value: FuelPrice } | null = null;
// After a failed live search, use the estimate for a while before searching again.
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
  // Sanity check: Thai Gasohol 95 has stayed between ฿28 and ฿50 for years.
  if (!j || !Number.isFinite(g95) || g95 < 28 || g95 > 50)
    throw new Error("Implausible fuel price");
  const diesel = Number(j.diesel);
  return {
    gasohol95: Math.round(g95 * 100) / 100,
    diesel:
      Number.isFinite(diesel) && diesel > 20 && diesel < 50 ? diesel : null,
    asOf: typeof j.as_of === "string" ? j.as_of.slice(0, 10) : today,
    source,
    note: typeof j.note === "string" ? j.note.slice(0, 160) : "",
    sources,
  };
}

const ASK = (today: string) =>
  `Today is ${today}. What is the retail pump price in Chiang Mai, Thailand (PTT or Bangchak), ` +
  `in Thai baht per litre, for Gasohol 95 and for Diesel (B7)?`;

/** Live price via web search (Groq browser search, or Gemini with billing). */
async function searched(): Promise<FuelPrice> {
  const today = new Date().toISOString().slice(0, 10);
  const { text, sources } = await askAI(
    `${ASK(today)} Look it up with a web search first. Then write your final answer as plain text: ` +
      `just a JSON object in this shape, nothing else: ` +
      `{"gasohol95": 0.0, "diesel": 0.0, "as_of": "YYYY-MM-DD", "note": "one short sentence naming the source"}`,
    { search: true, timeoutMs: 30000 },
  );
  const p = toFuelPrice(parseJsonObject<Raw>(text), "ai-search", sources);
  return { ...p, note: p.note || "Found by AI with a live web search." };
}

/** The AI's best estimate without live search. */
async function estimated(): Promise<FuelPrice> {
  const today = new Date().toISOString().slice(0, 10);
  const { text } = await askAI(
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
  const p = toFuelPrice(parseJsonObject<Raw>(text), "ai-estimate", []);
  return { ...p, note: `AI estimate (no live search). ${p.note}`.trim() };
}

export async function POST() {
  if (cache && Date.now() - cache.at < SIX_HOURS)
    return Response.json(cache.value);
  if (!aiConfigured()) return Response.json(FALLBACK);
  const attempts =
    Date.now() < searchBlockedUntil ? [estimated] : [searched, estimated];
  for (const attempt of attempts) {
    try {
      const value = await attempt();
      cache = { at: Date.now(), value };
      return Response.json(value);
    } catch (err) {
      if (attempt === searched)
        searchBlockedUntil = Date.now() + 30 * 60 * 1000;
      console.error(
        `fuel ${attempt.name} failed:`,
        err instanceof Error ? err.message : err,
      );
    }
  }
  return Response.json(FALLBACK);
}
