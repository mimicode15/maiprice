type Props = { eyebrow: string; title: string; body: string };

export function SectionHeading({ eyebrow, title, body }: Props) {
  return (
    <div className="mb-8 max-w-2xl">
      <p className="text-xs font-bold tracking-[0.25em] text-teal-ink uppercase">{eyebrow}</p>
      <h2 className="mt-3 font-display text-3xl leading-tight sm:text-4xl">{title}</h2>
      <p className="mt-3 text-ink-soft">{body}</p>
    </div>
  );
}
