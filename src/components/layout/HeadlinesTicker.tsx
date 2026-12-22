"use client";

import { useState } from "react";
import Link from "next/link";
import { Pause, Play } from "lucide-react";

export interface TickerHeadline {
  slug: string;
  title: string;
}

const Items = ({ items }: { items: TickerHeadline[] }) => (
  <>
    {items.map((item) => (
      <li key={item.slug} className="flex shrink-0 items-center">
        <Link
          href={`/article/${item.slug}`}
          className="whitespace-nowrap px-4 text-sm font-medium text-foreground underline-offset-4 hover:underline"
        >
          {item.title}
        </Link>
        <span aria-hidden className="h-1 w-1 rounded-full bg-foreground/30" />
      </li>
    ))}
  </>
);

/**
 * The wire: newest headlines drifting across the date strip. It pauses on hover and keyboard
 * focus, and has a real Pause button (WCAG 2.2.2: touch readers can't hover). With reduced
 * motion it is a still row the reader scrolls (see .ticker rules in globals.css).
 */
export const HeadlinesTicker = ({ items }: { items: TickerHeadline[] }) => {
  const [paused, setPaused] = useState(false);
  if (items.length === 0) return null;

  return (
    <section aria-label="Latest headlines" className="ticker flex min-w-0 flex-1 items-center gap-2" data-paused={paused || undefined}>
      <span className="shrink-0 text-[11px] font-bold uppercase tracking-[0.2em] text-primary">Latest</span>
      <div className="ticker-viewport relative min-w-0 flex-1 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_20px,black_calc(100%-20px),transparent)]">
        <div className="ticker-track flex w-max" style={{ ["--ticker-duration" as string]: `${Math.max(30, items.length * 8)}s` }}>
          <ul className="flex shrink-0 items-center">
            <Items items={items} />
          </ul>
          {/* The copy makes the loop seamless; it is hidden from assistive tech and the tab order. */}
          <ul className="ticker-clone flex shrink-0 items-center" aria-hidden inert>
            <Items items={items} />
          </ul>
        </div>
      </div>
      <button
        type="button"
        onClick={() => setPaused((p) => !p)}
        aria-pressed={paused}
        aria-label={paused ? "Play headlines" : "Pause headlines"}
        className="-my-1.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-foreground/70 transition-colors hover:bg-foreground/5 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:hidden"
      >
        {paused ? <Play className="h-4 w-4" aria-hidden /> : <Pause className="h-4 w-4" aria-hidden />}
      </button>
    </section>
  );
};
