"use client";

import { useUi } from "@/store/ui-store";

const LINKS = [
  { href: "#map", label: "Map" },
  { href: "#compare", label: "Compare" },
  { href: "#basket", label: "Basket" },
  { href: "#quiz", label: "Quiz" },
  { href: "#trends", label: "Trends" },
];

export function Header() {
  const setMapOnly = useUi((s) => s.setMapOnly);
  return (
    <header className="sticky top-0 z-40 border-b border-ink/10 bg-cream/85 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3">
        <a href="#top" className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-teal-pale font-display text-lg text-teal-ink">
            R
          </span>
          <span className="font-display text-2xl tracking-tight">RateLens</span>
        </a>
        <nav className="hidden items-center gap-6 text-sm font-semibold text-ink-soft md:flex">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} className="transition hover:text-ink">
              {l.label}
            </a>
          ))}
        </nav>
        <button
          type="button"
          onClick={() => setMapOnly(true)}
          className="rounded-full bg-teal-ink px-4 py-2 text-sm font-semibold text-cream shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
        >
          Map only
        </button>
      </div>
    </header>
  );
}
