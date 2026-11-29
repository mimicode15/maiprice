"use client";

import { useEffect, useState } from "react";
import type { FuelPrice } from "@/app/api/fuel/route";
import type { QuizQuestions, Verdict } from "@/app/api/quiz/route";
import { STORES, type Store } from "@/lib/demo-data";
import { googleDirectionsUrl } from "@/lib/directions";
import { kmBetween } from "@/lib/geo";
import { drivingLegs, type Leg } from "@/lib/mapbox";
import {
  AMOUNT_LABEL,
  ASSUMPTIONS,
  CHOICE_LABEL,
  MODE_LABEL,
  baht,
  compareTrips,
  type StoreCost,
  type TripAnswers,
  type TripResult,
} from "@/lib/trip";
import { useLocation } from "@/store/location-store";
import { useUi } from "@/store/ui-store";

type Prepared = { quiz: QuizQuestions; fuel: FuelPrice; legs: (Leg | null)[] };

async function post<T>(url: string, body?: unknown): Promise<T> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) throw new Error(`Request failed (${res.status})`);
  return (await res.json()) as T;
}

const TIME_LABEL = {
  free: "nothing",
  some: "฿150/hour",
  lots: "฿500/hour",
} as const;

export function TripQuiz({
  store,
  onClose,
}: {
  store: Store;
  onClose: () => void;
}) {
  const location = useLocation((s) => s.location);
  const ask = useLocation((s) => s.ask);
  const selectStore = useUi((s) => s.selectStore);

  const [prepared, setPrepared] = useState<Prepared | null>(null);
  const [error, setError] = useState("");
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Partial<TripAnswers>>({});
  const [result, setResult] = useState<TripResult | null>(null);
  const [verdict, setVerdict] = useState<Verdict | null>(null);

  // Close on Escape.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  // Fetch the AI questions, today's fuel price and travel times together.
  useEffect(() => {
    if (!location) return;
    let cancelled = false;
    const km = kmBetween(location, store);
    Promise.all([
      post<QuizQuestions>("/api/quiz", {
        action: "questions",
        store: store.name,
        area: location.label,
        km,
      }),
      post<FuelPrice>("/api/fuel"),
      drivingLegs(location, STORES),
    ])
      .then(
        ([quiz, fuel, legs]) => !cancelled && setPrepared({ quiz, fuel, legs }),
      )
      .catch((e: Error) => !cancelled && setError(e.message));
    return () => {
      cancelled = true;
    };
  }, [location, store]);

  const answer = (key: keyof TripAnswers, value: string) => {
    const next = { ...answers, [key]: value } as Partial<TripAnswers>;
    setAnswers(next);
    if (!prepared) return;
    if (step < prepared.quiz.questions.length - 1) {
      setStep(step + 1);
      return;
    }
    const full = next as TripAnswers;
    const r = compareTrips(
      store.id,
      prepared.legs,
      full,
      prepared.fuel.gasohol95,
    );
    if (!r) {
      setError("Couldn't find a route to this store.");
      return;
    }
    setResult(r);
    const side = (c: StoreCost) => ({
      name: c.store.name,
      goods: c.goods,
      travel: c.travel,
      timeCost: c.timeCost,
      total: c.total,
      km: c.km,
      minutes: c.minutes,
    });
    post<Verdict>("/api/quiz", {
      action: "verdict",
      input: {
        area: location?.label ?? "Chiang Mai",
        mode: MODE_LABEL[full.mode],
        amount: AMOUNT_LABEL[full.amount],
        timeValue: TIME_LABEL[full.time],
        fuelPerLitre: prepared.fuel.gasohol95,
        modeChoice: {
          choice: r.mode.choice,
          ownMode: MODE_LABEL[r.mode.own.mode],
          ownCost: r.mode.own.cost,
          grabMode: MODE_LABEL[r.mode.grab.mode],
          grabCost: r.mode.grab.cost,
        },
        selected: side(r.selected),
        best: side(r.best),
        nearest: side(r.nearest),
      },
    })
      .then(setVerdict)
      .catch(() => setVerdict(null));
  };

  const restart = () => {
    setStep(0);
    setAnswers({});
    setResult(null);
    setVerdict(null);
  };

  const q = prepared?.quiz.questions[step];

  return (
    <div
      className="bg-ink/40 fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-labelledby="quiz-title"
        onClick={(e) => e.stopPropagation()}
        className="border-ink/10 bg-cream max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-teal-ink flex items-center gap-2 text-xs font-bold tracking-[0.2em] uppercase">
              Trip quiz{" "}
              <span className="bg-teal-pale text-teal-ink rounded-full px-2 py-0.5 tracking-normal normal-case">
                AI
              </span>
            </p>
            <h2
              id="quiz-title"
              className="font-display mt-1 text-2xl leading-tight"
            >
              Is {store.name} worth the trip?
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="text-ink-soft hover:text-ink text-xl"
          >
            ✕
          </button>
        </div>

        {!location && (
          <div className="mt-5">
            <p className="text-sm">
              Tell us where you&apos;re starting from first.
            </p>
            <button
              type="button"
              onClick={() => {
                onClose();
                ask();
              }}
              className="bg-teal-ink mt-3 rounded-full px-4 py-2.5 text-sm font-bold text-white"
            >
              Set my location
            </button>
          </div>
        )}

        {location && error && (
          <p className="mt-5 text-sm font-semibold text-red-600">{error}</p>
        )}

        {location && !error && !prepared && (
          <p className="text-ink-soft mt-6 animate-pulse text-sm">
            Writing your quiz and checking today&apos;s fuel price…
          </p>
        )}

        {prepared && !result && q && (
          <div className="mt-5">
            {step === 0 && (
              <p className="text-ink-soft text-sm">{prepared.quiz.intro}</p>
            )}
            <div className="mt-4 flex gap-1.5">
              {prepared.quiz.questions.map((_, i) => (
                <span
                  key={i}
                  className={`h-1.5 flex-1 rounded-full ${i <= step ? "bg-teal-ink" : "bg-ink/10"}`}
                />
              ))}
            </div>
            <p className="mt-4 text-lg font-bold">{q.question}</p>
            <div className="mt-3 grid gap-2">
              {q.options.map((o) => (
                <button
                  key={o.value}
                  type="button"
                  onClick={() => answer(q.key, o.value)}
                  className="border-ink/15 hover:border-teal-ink hover:bg-teal-pale/30 rounded-2xl border bg-white px-4 py-3 text-left text-sm font-semibold"
                >
                  {o.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {result && prepared && (
          <Result
            result={result}
            verdict={verdict}
            fuel={prepared.fuel}
            onShow={(s) => {
              selectStore(s.id);
              onClose();
            }}
            onRestart={restart}
          />
        )}
      </div>
    </div>
  );
}

function Result({
  result,
  verdict,
  fuel,
  onShow,
  onRestart,
}: {
  result: TripResult;
  verdict: Verdict | null;
  fuel: FuelPrice;
  onShow: (s: Store) => void;
  onRestart: () => void;
}) {
  const { selected, best, nearest, answers, mode } = result;
  const grabWins = mode.choice === "grab";
  const rows: { label: string; cost: StoreCost }[] = [
    { label: "Your pick", cost: selected },
  ];
  if (best.store.id !== selected.store.id)
    rows.push({ label: "Cheapest trip", cost: best });
  if (
    nearest.store.id !== selected.store.id &&
    nearest.store.id !== best.store.id
  )
    rows.push({ label: "Closest", cost: nearest });

  return (
    <div className="mt-5">
      <div
        className={`rounded-2xl px-4 py-3 text-white ${grabWins ? "bg-[#00b14f]" : "bg-teal-ink"}`}
      >
        <p className="text-[11px] font-bold tracking-[0.2em] uppercase opacity-85">
          Verdict
        </p>
        <p className="font-display text-2xl leading-tight">
          You should {CHOICE_LABEL[mode.choice].toLowerCase()}
          {best.store.id !== selected.store.id ? ` to ${best.store.name}` : ""}
        </p>
        <p className="mt-1 text-xs opacity-90">
          {MODE_LABEL[mode.own.mode]} {baht(mode.own.cost)} vs{" "}
          {MODE_LABEL[mode.grab.mode]} {baht(mode.grab.cost)} (travel + your
          time) · saves {baht(mode.saving)}
        </p>
      </div>

      <div className="bg-teal-pale/40 mt-3 rounded-2xl p-4">
        {verdict ? (
          <>
            <p className="font-display text-xl leading-snug">
              {verdict.headline}
            </p>
            <p className="mt-2 text-sm">{verdict.explanation}</p>
            <p className="text-teal-ink mt-2 text-xs font-semibold">
              Tip: {verdict.tip}
            </p>
            {verdict.ai && (
              <p className="text-ink-soft mt-2 text-[11px]">
                AI summary of the numbers below.
              </p>
            )}
          </>
        ) : (
          <p className="text-ink-soft animate-pulse text-sm">
            Explaining your result…
          </p>
        )}
      </div>

      <p className="text-ink-soft mt-4 text-xs font-semibold">
        {MODE_LABEL[answers.mode]} · {AMOUNT_LABEL[answers.amount]} · round trip
      </p>
      <table className="mt-2 w-full text-sm">
        <thead className="text-ink-soft text-left text-[11px] uppercase">
          <tr>
            <th className="pb-1 font-semibold">Store</th>
            <th className="pb-1 text-right font-semibold">Shopping</th>
            <th className="pb-1 text-right font-semibold">Travel</th>
            {answers.time !== "free" && (
              <th className="pb-1 text-right font-semibold">Time</th>
            )}
            <th className="pb-1 text-right font-semibold">Total</th>
          </tr>
        </thead>
        <tbody className="divide-ink/10 divide-y">
          {rows.map(({ label, cost }) => (
            <tr key={label}>
              <td className="py-2">
                <span className="text-ink-soft block text-[11px] font-semibold">
                  {label}
                </span>
                <button
                  type="button"
                  onClick={() => onShow(cost.store)}
                  className="text-left font-semibold hover:underline"
                >
                  {cost.store.name}
                </button>
                <span className="text-ink-soft block text-[11px]">
                  {cost.km.toFixed(1)} km · {Math.round(cost.minutes)} min
                </span>
              </td>
              <td className="py-2 text-right">{baht(cost.goods)}</td>
              <td className="py-2 text-right">{baht(cost.travel)}</td>
              {answers.time !== "free" && (
                <td className="py-2 text-right">{baht(cost.timeCost)}</td>
              )}
              <td className="py-2 text-right font-bold">{baht(cost.total)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="mt-4 flex flex-wrap gap-2">
        <a
          href={googleDirectionsUrl(best.store)}
          target="_blank"
          rel="noopener noreferrer"
          className="bg-teal-ink rounded-full px-4 py-2 text-xs font-bold text-white"
        >
          Directions to {best.store.name}
        </a>
        <button
          type="button"
          onClick={onRestart}
          className="border-ink/15 rounded-full border bg-white px-4 py-2 text-xs font-bold"
        >
          Try other answers
        </button>
      </div>

      <div className="text-ink-soft mt-4 space-y-1 text-[11px] leading-relaxed">
        <p>
          Fuel: Gasohol 95 at ฿{fuel.gasohol95.toFixed(2)}/litre
          {fuel.source === "gemini-search"
            ? ` · found by AI with a live web search${fuel.asOf ? ` (${fuel.asOf})` : ""}.`
            : ` · ${fuel.note}`}
          {fuel.sources.map((s, i) => (
            <a
              key={s.url}
              href={s.url}
              target="_blank"
              rel="noopener noreferrer"
              className="ml-1 underline"
            >
              [{i + 1}]
            </a>
          ))}
        </p>
        <p>
          Assumes a car does {ASSUMPTIONS.carKmPerLitre} km/L (+฿
          {ASSUMPTIONS.runningCostPerKm.car}/km running costs,{" "}
          {ASSUMPTIONS.parkingMinutes.car} min parking) and a motorbike{" "}
          {ASSUMPTIONS.motorbikeKmPerLitre} km/L (+฿
          {ASSUMPTIONS.runningCostPerKm.motorbike}/km). Grab ride time counts
          half since you&apos;re a passenger. Grab fares are estimates. Drive
          times from Mapbox. Shelf prices are mock data.
        </p>
      </div>
    </div>
  );
}
