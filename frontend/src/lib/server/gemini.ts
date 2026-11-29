// Server-only: imported by route handlers. GEMINI_API_KEY is never sent to the browser.

const API = "https://generativelanguage.googleapis.com/v1beta/models";
export const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";
/** Tried when the main model is overloaded or out of quota. */
const BACKUP_MODELS = (
  process.env.GEMINI_BACKUP_MODELS || "gemini-3.5-flash,gemini-flash-latest"
)
  .split(",")
  .map((m) => m.trim())
  .filter((m) => m && m !== GEMINI_MODEL);

export function geminiConfigured(): boolean {
  return Boolean(process.env.GEMINI_API_KEY);
}

type GeminiResponse = {
  candidates?: {
    content?: { parts?: { text?: string }[] };
    groundingMetadata?: {
      groundingChunks?: { web?: { uri?: string; title?: string } }[];
    };
  }[];
  error?: { message?: string };
};

export type GeminiReply = {
  text: string;
  sources: { title: string; url: string }[];
};

/**
 * One Gemini call. `search: true` lets Gemini use Google Search (for live
 * facts like today's fuel price). `schema` forces a JSON reply in that shape.
 */
export async function askGemini(
  prompt: string,
  opts: {
    search?: boolean;
    schema?: object;
    timeoutMs?: number;
    noBackups?: boolean;
  } = {},
): Promise<GeminiReply> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY is not set");
  const body: Record<string, unknown> = {
    contents: [{ role: "user", parts: [{ text: prompt }] }],
    generationConfig: {
      temperature: 0.7,
      ...(opts.schema
        ? { responseMimeType: "application/json", responseSchema: opts.schema }
        : {}),
    },
  };
  if (opts.search) body.tools = [{ google_search: {} }];

  let data: GeminiResponse = {};
  let lastError = "Gemini unavailable";
  // Main model gets one quick retry (busy errors are often momentary), then backups.
  const attempts = opts.noBackups
    ? [GEMINI_MODEL]
    : [GEMINI_MODEL, GEMINI_MODEL, ...BACKUP_MODELS];
  for (const [i, model] of attempts.entries()) {
    if (i === 1) await new Promise((r) => setTimeout(r, 1200));
    let res: Response;
    try {
      res = await fetch(`${API}/${model}:generateContent`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(opts.timeoutMs ?? 10000),
      });
    } catch (err) {
      // Too slow (overloaded) or network error: try the next model.
      lastError = err instanceof Error ? err.message : String(err);
      continue;
    }
    data = (await res.json()) as GeminiResponse;
    if (res.ok) break;
    lastError = data.error?.message || `Gemini error ${res.status}`;
    // Busy (503), out of quota (429) or model not available (404): try the next model.
    if (![404, 429, 500, 503].includes(res.status)) throw new Error(lastError);
    data = {};
  }
  if (!data.candidates) throw new Error(lastError);
  const cand = data.candidates?.[0];
  const text = (cand?.content?.parts ?? []).map((p) => p.text ?? "").join("");
  const sources = (cand?.groundingMetadata?.groundingChunks ?? [])
    .map((c) => ({ title: c.web?.title ?? "", url: c.web?.uri ?? "" }))
    .filter((s) => s.url)
    .slice(0, 3);
  return { text, sources };
}

/** Pull the first {...} object out of a reply (search replies can't use a schema). */
export function parseJsonObject<T>(text: string): T | null {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start < 0 || end <= start) return null;
  try {
    return JSON.parse(text.slice(start, end + 1)) as T;
  } catch {
    return null;
  }
}
