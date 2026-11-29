// Server-only: imported by route handlers. API keys are never sent to the browser.
//
// One function, askAI(), for every AI call in the app. Two providers:
//   groq   (GROQ_API_KEY)   - fast, OpenAI-style API
//   gemini (GEMINI_API_KEY) - Google
// AI_PROVIDER picks which goes first (default: groq if its key is set).
// The other provider is the backup, so switching is just a setting change.

type Provider = "groq" | "gemini";

export type AIReply = {
  text: string;
  sources: { title: string; url: string }[];
  provider: Provider;
  model: string;
};

export type AIOptions = {
  /** Let the model search the web (for live facts like today's fuel price). */
  search?: boolean;
  /** Ask for a JSON reply in this shape. */
  schema?: object;
  timeoutMs?: number;
  /** Only try the main model of each provider once (used for search). */
  noBackups?: boolean;
};

const list = (v: string | undefined, fallback: string) =>
  (v || fallback)
    .split(",")
    .map((m) => m.trim())
    .filter(Boolean);

const CONFIG = {
  groq: {
    key: () => process.env.GROQ_API_KEY,
    models: () =>
      list(
        [process.env.GROQ_MODEL, process.env.GROQ_BACKUP_MODELS]
          .filter(Boolean)
          .join(","),
        "openai/gpt-oss-120b,openai/gpt-oss-20b,qwen/qwen3.8-27b",
      ),
    // gpt-oss models can search the web with Groq's browser_search tool.
    searchModels: () =>
      list(
        process.env.GROQ_SEARCH_MODEL,
        "openai/gpt-oss-120b,openai/gpt-oss-20b",
      ),
  },
  gemini: {
    key: () => process.env.GEMINI_API_KEY,
    models: () =>
      list(
        [process.env.GEMINI_MODEL, process.env.GEMINI_BACKUP_MODELS]
          .filter(Boolean)
          .join(","),
        "gemini-3.5-flash,gemini-flash-latest",
      ),
    searchModels: () =>
      list(process.env.GEMINI_MODEL, "gemini-3.5-flash").slice(0, 1),
  },
};

function providerOrder(): Provider[] {
  const preferred = (process.env.AI_PROVIDER || "").toLowerCase();
  const order: Provider[] =
    preferred === "gemini" ? ["gemini", "groq"] : ["groq", "gemini"];
  return order.filter((p) => Boolean(CONFIG[p].key()));
}

export function aiConfigured(): boolean {
  return providerOrder().length > 0;
}

/** Parse a response body, tolerating raw line breaks inside strings. */
async function readJson<T>(res: Response): Promise<T> {
  const raw = await res.text();
  try {
    return JSON.parse(raw) as T;
  } catch {
    try {
      return JSON.parse(raw.replace(/[\u0000-\u001F]+/g, " ")) as T;
    } catch {
      return {} as T;
    }
  }
}

/** Errors worth trying another model for: busy, rate-limited, missing model, timeout. */
class RetryableError extends Error {}

async function callGroq(
  key: string,
  model: string,
  prompt: string,
  opts: AIOptions,
): Promise<Omit<AIReply, "provider" | "model">> {
  const content = opts.schema
    ? `${prompt}\n\nReply with ONLY a JSON object matching this JSON schema, no other text:\n${JSON.stringify(opts.schema)}`
    : prompt;
  const body: Record<string, unknown> = {
    model,
    messages: [{ role: "user", content }],
    temperature: 0.7,
  };
  if (opts.search) body.tools = [{ type: "browser_search" }];
  // With tools, response_format isn't allowed; we parse the JSON from the text instead.
  else if (opts.schema) body.response_format = { type: "json_object" };

  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${key}`,
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(opts.timeoutMs ?? 10000),
  });
  const data = await readJson<{
    choices?: {
      message?: {
        content?: string;
        executed_tools?: {
          search_results?: { results?: { title?: string; url?: string }[] };
        }[];
      };
    }[];
    error?: { message?: string };
  }>(res);
  if (!res.ok) {
    const msg = data.error?.message || `Groq error ${res.status}`;
    // Busy/limited/missing model, or a model that fumbled its search tool call.
    if (
      [404, 408, 429, 500, 502, 503].includes(res.status) ||
      /tool call/i.test(msg)
    )
      throw new RetryableError(msg);
    throw new Error(msg);
  }
  const message = data.choices?.[0]?.message;
  const sources = (message?.executed_tools ?? [])
    .flatMap((t) => t.search_results?.results ?? [])
    .map((r) => ({ title: r.title ?? "", url: r.url ?? "" }))
    .filter((s) => s.url)
    .slice(0, 3);
  return { text: message?.content ?? "", sources };
}

async function callGemini(
  key: string,
  model: string,
  prompt: string,
  opts: AIOptions,
): Promise<Omit<AIReply, "provider" | "model">> {
  const body: Record<string, unknown> = {
    contents: [{ role: "user", parts: [{ text: prompt }] }],
    generationConfig: {
      temperature: 0.7,
      ...(opts.schema && !opts.search
        ? { responseMimeType: "application/json", responseSchema: opts.schema }
        : {}),
    },
  };
  if (opts.search) body.tools = [{ google_search: {} }];

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(opts.timeoutMs ?? 10000),
    },
  );
  const data = await readJson<{
    candidates?: {
      content?: { parts?: { text?: string }[] };
      groundingMetadata?: {
        groundingChunks?: { web?: { uri?: string; title?: string } }[];
      };
    }[];
    error?: { message?: string };
  }>(res);
  if (!res.ok) {
    const msg = data.error?.message || `Gemini error ${res.status}`;
    if ([404, 429, 500, 503].includes(res.status))
      throw new RetryableError(msg);
    throw new Error(msg);
  }
  const cand = data.candidates?.[0];
  const sources = (cand?.groundingMetadata?.groundingChunks ?? [])
    .map((c) => ({ title: c.web?.title ?? "", url: c.web?.uri ?? "" }))
    .filter((s) => s.url)
    .slice(0, 3);
  return {
    text: (cand?.content?.parts ?? []).map((p) => p.text ?? "").join(""),
    sources,
  };
}

/**
 * One AI call. Tries the preferred provider's models in order, then the
 * other provider's. Throws only if every option fails (callers then use
 * built-in wording).
 */
export async function askAI(
  prompt: string,
  opts: AIOptions = {},
): Promise<AIReply> {
  const providers = providerOrder();
  if (providers.length === 0) throw new Error("No AI key set");
  const errors: string[] = [];
  for (const provider of providers) {
    const cfg = CONFIG[provider];
    const key = cfg.key()!;
    const models = opts.search ? cfg.searchModels() : cfg.models();
    for (const model of opts.noBackups ? models.slice(0, 1) : models) {
      try {
        const reply =
          provider === "groq"
            ? await callGroq(key, model, prompt, opts)
            : await callGemini(key, model, prompt, opts);
        if (!reply.text.trim()) throw new RetryableError("Empty reply");
        console.info(`AI answered: ${provider}/${model}`);
        return { ...reply, provider, model };
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        errors.push(`${provider}/${model}: ${msg.slice(0, 120)}`);
        console.warn(
          `AI attempt failed: ${provider}/${model}: ${msg.slice(0, 160)}`,
        );
        const retryable =
          err instanceof RetryableError ||
          (err instanceof Error &&
            (err.name === "TimeoutError" || err.name === "AbortError"));
        if (!retryable) break; // e.g. bad key: skip to the next provider
      }
    }
  }
  throw new Error(`All AI options failed. ${errors.join(" | ")}`);
}

/** Pull the first {...} object out of a reply. */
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
