import { BasketBuilder } from "@/components/basket/basket-builder";
import { InflationChart } from "@/components/charts/inflation-chart";
import { Header } from "@/components/layout/header";
import { SectionHeading } from "@/components/layout/section-heading";
import { HeroMap } from "@/components/map/hero-map";
import { QuizTeaser } from "@/components/quiz/quiz-teaser";
import { PriceCompare } from "@/components/store/price-compare";
import { DEMO_LABEL } from "@/lib/demo-data";

const STATS = [
  {
    value: "3 chains",
    label: "Tops, Lotus's and Big C",
    className: "bg-teal-pale/50",
  },
  {
    value: "6 items",
    label: "Same brand, same size, every shelf",
    className: "bg-sunset/40",
  },
  {
    value: "Northern CPI",
    label: "The official yardstick for inflation",
    className: "bg-lime-pale/50",
  },
];

export default function Home() {
  return (
    <div id="top">
      <div className="bg-sunset/40 text-sunset-ink px-4 py-1.5 text-center text-xs font-semibold">
        {DEMO_LABEL}
      </div>
      <Header />

      <main className="mx-auto max-w-7xl px-5">
        <section id="map" className="scroll-mt-24 pt-10 pb-16">
          <div className="mb-8 max-w-3xl">
            <p className="text-teal-ink text-xs font-bold tracking-[0.25em] uppercase">
              Chiang Mai · Tops · Lotus&apos;s · Big C
            </p>
            <h1 className="font-display mt-3 text-4xl leading-[1.05] sm:text-6xl">
              See the real price of living in Chiang Mai.
            </h1>
            <p className="text-ink-soft mt-4 max-w-2xl text-base sm:text-lg">
              RateLens tracks identical products across Tops, Lotus&apos;s and
              Big C, and shows who is raising prices faster than inflation.
            </p>
          </div>
          <HeroMap />
          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            {STATS.map((s) => (
              <div
                key={s.value}
                className={`rounded-2xl px-5 py-4 ${s.className}`}
              >
                <p className="font-display text-2xl">{s.value}</p>
                <p className="text-ink-soft text-sm">{s.label}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="compare" className="scroll-mt-24 py-16">
          <SectionHeading
            eyebrow="Same product"
            title="Three prices."
            body="Identical items, same brand and size, priced at each chain. Lime marks the cheapest shelf."
          />
          <PriceCompare />
        </section>

        <section id="basket" className="scroll-mt-24 py-16">
          <SectionHeading
            eyebrow="Your basket"
            title="Build it once. Shop smarter every week."
            body="Tick what you buy. RateLens prices it at every chain and finds the cheapest split."
          />
          <BasketBuilder />
        </section>

        <section id="quiz" className="scroll-mt-24 py-16">
          <SectionHeading
            eyebrow="3 quick questions"
            title="Tell us how you shop."
            body="Your answers shape the plan, so convenience shoppers and bargain hunters get different advice."
          />
          <QuizTeaser />
        </section>

        <section id="trends" className="scroll-mt-24 py-16">
          <SectionHeading
            eyebrow="Inflation check"
            title="Who is running hotter than CPI?"
            body="Each chain's basket over time, next to the official Northern-region CPI."
          />
          <InflationChart />
        </section>
      </main>

      <footer className="border-ink/10 bg-cream-deep/60 mt-10 border-t">
        <div className="text-ink-soft mx-auto flex max-w-7xl flex-col gap-3 px-5 py-8 text-sm sm:flex-row sm:items-center sm:justify-between">
          <p>
            <span className="font-display text-ink text-lg">RateLens</span> ·
            Local data. Clear visuals. Smarter decisions.
          </p>
          <p>
            Inflation context: TPSO Northern-region CPI. Prices on this build
            are demo placeholders.
          </p>
        </div>
      </footer>
    </div>
  );
}
