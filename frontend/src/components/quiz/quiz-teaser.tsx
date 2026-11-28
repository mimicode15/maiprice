"use client";

import { useState } from "react";

const QUESTIONS = [
  { id: "freq", q: "How often do you shop?", options: ["Daily top-ups", "Weekly shop", "Monthly stock-up"] },
  { id: "pref", q: "What matters more?", options: ["Convenience", "Balance", "Lowest price"] },
  { id: "cat", q: "What do you buy most?", options: ["Pantry & drinks", "Personal care", "Household"] },
];

function planFor(pref: string): string {
  if (pref === "Convenience") {
    return "Stick to your nearest chain for daily items, and only split out the big household buys.";
  }
  if (pref === "Lowest price") {
    return "Split your basket: buy each item wherever it is cheapest, grouped into two trips a month.";
  }
  return "Do one main shop at your best-value chain and one quick top-up stop for the rest.";
}

export function QuizTeaser() {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const done = QUESTIONS.every((q) => answers[q.id]);

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {QUESTIONS.map((question, i) => (
        <div key={question.id} className="rounded-3xl border border-ink/10 bg-white/70 p-6">
          <p className="text-xs font-bold tracking-[0.2em] text-sunset-ink uppercase">
            Question {i + 1} of 3
          </p>
          <p className="mt-2 font-display text-xl">{question.q}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {question.options.map((opt) => {
              const on = answers[question.id] === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setAnswers((a) => ({ ...a, [question.id]: opt }))}
                  className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${
                    on ? "border-sunset-ink bg-sunset text-ink" : "border-ink/15 bg-cream hover:border-ink/30"
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        </div>
      ))}
      <div className="rounded-3xl bg-ink p-6 text-cream lg:col-span-3">
        <p className="text-xs font-bold tracking-[0.2em] text-lime-pale uppercase">Your plan · demo</p>
        <p className="mt-2 text-lg">
          {done ? planFor(answers.pref) : "Answer all three to see a recommendation."}
        </p>
        <p className="mt-3 text-xs text-cream/60">
          In the real app, the numbers come from the FastAPI pricing algorithm and Gemini writes this
          explanation in plain English.
        </p>
      </div>
    </div>
  );
}
