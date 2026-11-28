const LINKS = [
  { href: "#map", label: "Map" },
  { href: "#trends", label: "Trends" },
];

export function Header() {
  return (
    <header className="border-ink/10 bg-cream/85 sticky top-0 z-40 border-b backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3">
        <a href="#top" className="flex items-center gap-2 md:gap-3">
          <span className="bg-teal-pale font-display text-teal-ink flex h-9 w-9 items-center justify-center rounded-full text-lg">
            M
          </span>
          <span className="font-display text-2xl tracking-tight">MaiPrice</span>
          <span className="border-ink/15 text-ink-soft hidden border-l pl-3 text-sm font-medium md:inline">
            Local data. Clear visuals. Smarter decisions.
          </span>
        </a>
        <nav className="text-ink-soft flex items-center gap-6 text-sm font-semibold">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} className="hover:text-ink transition">
              {l.label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}
