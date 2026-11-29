import { aiConfigured, askAI, parseJsonObject } from "@/lib/server/ai";

/**
 * AI side of the "Is it worth the trip?" quiz (Groq or Gemini, see lib/server/ai.ts).
 *   action "questions": the AI writes the 3 quiz questions for this store.
 *   action "verdict":   the AI explains numbers the browser already calculated.
 * the AI only writes words. Option values are fixed so the maths stays exact.
 * Without a key, or if the AI fails, built-in wording is returned instead.
 */

const OPTION_KEYS = {
  mode: ["car", "motorbike", "grab_car", "grab_bike"],
  amount: ["one", "ten", "basket"],
  time: ["free", "some", "lots"],
} as const;

type QuestionKey = keyof typeof OPTION_KEYS;
export type QuizQuestion = {
  key: QuestionKey;
  question: string;
  options: { value: string; label: string }[];
};
export type QuizQuestions = {
  intro: string;
  questions: QuizQuestion[];
  ai: boolean;
};

const DEFAULT_WORDING: Record<
  QuestionKey,
  { question: string; labels: Record<string, string> }
> = {
  mode: {
    question: "How are you getting there?",
    labels: {
      car: "My car",
      motorbike: "My motorbike",
      grab_car: "GrabCar",
      grab_bike: "GrabBike",
    },
  },
  amount: {
    question: "What are you buying?",
    labels: {
      one: "Just 1 Snickers bar",
      ten: "10 Snickers bars",
      basket: "A full basket (6 items)",
    },
  },
  time: {
    question: "How much is your time worth today?",
    labels: {
      free: "I've got all day",
      some: "A bit (฿150/hour)",
      lots: "A lot (฿500/hour)",
    },
  },
};

function buildQuestions(
  intro: string,
  wording: Partial<
    Record<
      QuestionKey,
      { question?: string } & Record<string, string | undefined>
    >
  >,
  ai: boolean,
): QuizQuestions {
  const questions = (Object.keys(OPTION_KEYS) as QuestionKey[]).map((key) => {
    const w = wording[key] ?? {};
    const d = DEFAULT_WORDING[key];
    return {
      key,
      question: clean(w.question) || d.question,
      options: OPTION_KEYS[key].map((value) => ({
        value,
        // Money amounts in labels must stay true to the maths, so keep ours for "time".
        label:
          key === "time" ? d.labels[value] : clean(w[value]) || d.labels[value],
      })),
    };
  });
  return { intro, questions, ai };
}

function clean(s: unknown, max = 120): string {
  return typeof s === "string"
    ? s.replace(/\s+/g, " ").trim().slice(0, max)
    : "";
}

const optionProps = (keys: readonly string[]) =>
  Object.fromEntries([
    ["question", { type: "string" }],
    ...keys.map((k) => [k, { type: "string" }]),
  ]);

const QUESTIONS_SCHEMA = {
  type: "object",
  properties: {
    intro: { type: "string" },
    mode: {
      type: "object",
      properties: optionProps(OPTION_KEYS.mode),
      required: ["question", ...OPTION_KEYS.mode],
    },
    amount: {
      type: "object",
      properties: optionProps(OPTION_KEYS.amount),
      required: ["question", ...OPTION_KEYS.amount],
    },
    time: {
      type: "object",
      properties: { question: { type: "string" } },
      required: ["question"],
    },
  },
  required: ["intro", "mode", "amount", "time"],
};

async function questions(ctx: {
  store: string;
  area: string;
  km: number;
}): Promise<QuizQuestions> {
  const fallbackIntro = `Let's see if ${ctx.store} is worth the trip from ${ctx.area}.`;
  if (!aiConfigured()) return buildQuestions(fallbackIntro, {}, false);
  try {
    const { text } = await askAI(
      `You write a quick, friendly 3-question quiz for MaiPrice, a grocery price map of Chiang Mai, Thailand. ` +
        `The shopper is in ${ctx.area} and is looking at ${ctx.store}, about ${ctx.km.toFixed(1)} km away. ` +
        `We will work out whether the trip is worth it versus other stores.\n` +
        `Write: "intro" (one upbeat sentence, max 18 words, mention the area and store); ` +
        `"mode": a question about how they'll travel, with short labels for car, motorbike, grab_car (GrabCar), grab_bike (GrabBike); ` +
        `"amount": a question about how much they're buying, with short labels for one (1 Snickers bar), ten (10 Snickers bars), basket (a full basket of 6 everyday items); ` +
        `"time": a question about how much their time is worth today. ` +
        `Keep every label under 6 words. Light local flavour is welcome (songthaews, Nimman traffic). No prices or numbers except the ones given.`,
      { schema: QUESTIONS_SCHEMA },
    );
    const j = parseJsonObject<Record<string, unknown>>(text);
    if (!j) throw new Error("AI reply was not JSON");
    return buildQuestions(
      clean(j.intro, 160) || fallbackIntro,
      j as Partial<Record<QuestionKey, Record<string, string>>>,
      true,
    );
  } catch (err) {
    console.error("quiz questions failed:", err);
    return buildQuestions(fallbackIntro, {}, false);
  }
}

// ---------- verdict ----------

type Side = {
  name: string;
  goods: number;
  travel: number;
  timeCost: number;
  total: number;
  km: number;
  minutes: number;
};
type ModeChoice = {
  choice: "drive" | "ride" | "grab";
  ownMode: string;
  ownCost: number;
  grabMode: string;
  grabCost: number;
};
type VerdictInput = {
  modeChoice: ModeChoice;
  area: string;
  mode: string;
  amount: string;
  timeValue: string;
  fuelPerLitre: number;
  selected: Side;
  best: Side;
  nearest: Side;
};
export type Verdict = {
  headline: string;
  explanation: string;
  tip: string;
  ai: boolean;
};

const b = (n: number) => `฿${Math.round(n)}`;

const CHOICE_TEXT = {
  drive: "drive",
  ride: "ride your motorbike",
  grab: "take a Grab",
};

function breakdown(x: Side): string {
  const parts = [`${b(x.goods)} shopping`, `${b(x.travel)} travel`];
  if (x.timeCost >= 1) parts.push(`${b(x.timeCost)} of your time`);
  return `${b(x.total)} all in (${parts.join(" + ")})`;
}

function fallbackVerdict(v: VerdictInput): Verdict {
  const same = v.best.name === v.selected.name;
  const m = v.modeChoice;
  const modeLine =
    m.choice === "grab"
      ? `A ${m.grabMode} works out ${b(m.ownCost - m.grabCost)} cheaper than going by ${m.ownMode.toLowerCase()} once your time is counted.`
      : `Going by ${m.ownMode.toLowerCase()} beats a ${m.grabMode} by ${b(m.grabCost - m.ownCost)}.`;
  return {
    headline: same
      ? `${v.selected.name} is your cheapest trip`
      : `Go to ${v.best.name} instead and save ${b(v.selected.total - v.best.total)}`,
    explanation: same
      ? `It costs ${breakdown(v.selected)}. ${modeLine}`
      : `${v.selected.name} costs ${breakdown(v.selected)}; ${v.best.name} comes to ${b(v.best.total)}. ${modeLine}`,
    tip: v.amount.startsWith("Full")
      ? "Bigger shops make longer trips pay off; small ones rarely do."
      : "For one or two items, the closest store usually wins once travel is counted.",
    ai: false,
  };
}

function validVerdictInput(x: unknown): x is VerdictInput {
  const v = x as VerdictInput;
  const side = (s: Side) =>
    s &&
    typeof s.name === "string" &&
    s.name.length < 80 &&
    [s.goods, s.travel, s.timeCost, s.total, s.km, s.minutes].every(
      (n) => Number.isFinite(n) && n >= 0 && n < 100000,
    );
  const m = v?.modeChoice;
  const modeOk =
    m &&
    ["drive", "ride", "grab"].includes(m.choice) &&
    [m.ownCost, m.grabCost].every(
      (n) => Number.isFinite(n) && n >= 0 && n < 100000,
    ) &&
    typeof m.ownMode === "string" &&
    typeof m.grabMode === "string";
  return Boolean(
    modeOk &&
    v &&
    typeof v.area === "string" &&
    side(v.selected) &&
    side(v.best) &&
    side(v.nearest) &&
    Number.isFinite(v.fuelPerLitre),
  );
}

const VERDICT_SCHEMA = {
  type: "object",
  properties: {
    headline: { type: "string" },
    explanation: { type: "string" },
    tip: { type: "string" },
  },
  required: ["headline", "explanation", "tip"],
};

async function verdict(v: VerdictInput): Promise<Verdict> {
  const fallback = fallbackVerdict(v);
  if (!aiConfigured()) return fallback;
  const fmt = (s: Side) =>
    `${s.name}: shopping ${b(s.goods)}, travel ${b(s.travel)}, time cost ${b(s.timeCost)}, TOTAL ${b(s.total)}, ${s.km.toFixed(1)} km round trip, ${Math.round(s.minutes)} min round trip`;
  try {
    const { text } = await askAI(
      `You are MaiPrice, a friendly grocery-price assistant for Chiang Mai. Explain this trip comparison to a shopper. ` +
        `Use ONLY the numbers below, exactly as written (whole baht). Do not calculate new numbers except the difference between two TOTALs.\n` +
        `Shopper is in ${v.area}, travelling by ${v.mode}, buying ${v.amount}, time valued at ${v.timeValue}. Fuel: ฿${v.fuelPerLitre.toFixed(2)}/litre.\n` +
        `Store they picked — ${fmt(v.selected)}\nCheapest trip overall — ${fmt(v.best)}\nClosest store — ${fmt(v.nearest)}\n` +
        `Getting to ${v.best.name}: ${v.modeChoice.ownMode} costs ${b(v.modeChoice.ownCost)} (travel + time), ` +
        `${v.modeChoice.grabMode} costs ${b(v.modeChoice.grabCost)}. Decision already made: they should ${CHOICE_TEXT[v.modeChoice.choice]}.\n` +
        `Write: "headline" (max 12 words, which store to go to), "explanation" (2 short sentences: why that store, and why they should ${CHOICE_TEXT[v.modeChoice.choice]}), ` +
        `"tip" (1 short practical sentence). Warm, plain English, no emojis.`,
      { schema: VERDICT_SCHEMA },
    );
    const j = parseJsonObject<Record<string, unknown>>(text);
    if (!j) throw new Error("AI reply was not JSON");
    return {
      headline: clean(j.headline, 120) || fallback.headline,
      explanation: clean(j.explanation, 400) || fallback.explanation,
      tip: clean(j.tip, 200) || fallback.tip,
      ai: true,
    };
  } catch (err) {
    console.error("quiz verdict failed:", err);
    return fallback;
  }
}

export async function POST(req: Request) {
  let body: { action?: string; [k: string]: unknown };
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Bad request" }, { status: 400 });
  }
  if (body.action === "questions") {
    const store = clean(body.store, 80) || "this store";
    const area = clean(body.area, 80) || "Chiang Mai";
    const km = Number(body.km);
    return Response.json(
      await questions({ store, area, km: Number.isFinite(km) ? km : 3 }),
    );
  }
  if (body.action === "verdict" && validVerdictInput(body.input)) {
    return Response.json(await verdict(body.input));
  }
  return Response.json({ error: "Bad request" }, { status: 400 });
}
