import { InflationChart } from "@/components/charts/inflation-chart";
import { Header } from "@/components/layout/header";
import { SectionHeading } from "@/components/layout/section-heading";
import { HeroMap } from "@/components/map/hero-map";

export default function Home() {
  return (
    <div id="top">
      <Header />

      <main className="mx-auto max-w-7xl px-5">
        <section id="map" className="scroll-mt-24 pt-10 pb-16">
          <div className="mb-8">
            <p className="text-teal-ink text-xs font-bold tracking-[0.25em] uppercase">
              Chiang Mai · (Coming soon to more areas!)
            </p>
            <h1 className="font-display mt-3 text-[1.75rem] leading-tight">
              See the latest price trends of products around the Chiang Mai
              area.
            </h1>
            <p className="text-ink-soft mt-4 text-base sm:text-lg">
              MaiPrice maps products across popular stores in Chiang Mai so you
              can visually compare price trends.
            </p>
          </div>
          <HeroMap />
        </section>

        <section id="trends" className="scroll-mt-24 py-16">
          <SectionHeading
            eyebrow="Trends (Inflation check)"
            title="Who is running hotter than Consumer Price Index (CPI)?"
            body={
              <>
                Each chain&apos;s product basket over time, compared to the
                official Thailand TPSO Northern-region CPI. Are prices{" "}
                <span className="font-semibold text-red-600">hotter</span> /{" "}
                <span className="font-semibold text-blue-600">cooler</span> than
                inflation?
              </>
            }
          />
          <InflationChart />
        </section>
      </main>

      <footer className="border-ink/10 bg-cream-deep/60 mt-10 border-t">
        <div className="text-ink-soft mx-auto flex max-w-7xl flex-col gap-3 px-5 py-8 text-sm sm:flex-row sm:items-center sm:justify-between">
          <p>
            <span className="font-display text-ink text-lg">MaiPrice</span> ·
            Local data. Clear visuals. Smarter decisions.
          </p>
          <p>
            Inflation context: Thailand TPSO Northern-region CPI. Store
            locations ©{" "}
            <a
              href="https://www.openstreetmap.org/copyright"
              className="hover:text-ink underline"
              target="_blank"
              rel="noreferrer"
            >
              OpenStreetMap contributors
            </a>
            .
          </p>
        </div>
      </footer>
    </div>
  );
}
