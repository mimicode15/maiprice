import type { ReactNode } from "react";

type Props = { eyebrow: string; title: string; body: ReactNode };

export function SectionHeading({ eyebrow, title, body }: Props) {
  return (
    <div className="mb-8">
      <p className="text-teal-ink text-xs font-bold tracking-[0.25em] uppercase">
        {eyebrow}
      </p>
      <h2 className="font-display mt-3 text-3xl leading-tight sm:text-[2.125rem]">
        {title}
      </h2>
      <p className="text-ink-soft mt-3">{body}</p>
    </div>
  );
}
