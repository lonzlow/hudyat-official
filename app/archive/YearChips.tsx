"use client";

import Link from "next/link";
import { useLayoutEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export type YearChip = { key: string; href: string; label: string };

type Pill = { x: number; y: number; w: number; h: number; slide: boolean };

/**
 * The archive's year filter. The red pill is one element that slides to the chosen chip
 * (.year-pill in globals.css). Until it is measured, the active chip paints its own red, so the
 * server HTML and the first frame match.
 */
export function YearChips({ chips, active }: { chips: YearChip[]; active: string }) {
  const row = useRef<HTMLDivElement>(null);
  const [pill, setPill] = useState<Pill | null>(null);

  useLayoutEffect(() => {
    const place = () => {
      const el = row.current?.querySelector<HTMLElement>(`[data-chip="${active}"]`);
      if (!el) return;
      // The first placement jumps; later ones slide (chips wrap, so x and y can both change).
      setPill((prev) => ({ x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight, slide: prev !== null }));
    };
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [active]);

  return (
    // Chip backgrounds sit in normal flow under the positioned pill; each label is positioned so it
    // paints above the pill.
    <div ref={row} className="relative mb-12 flex flex-wrap gap-2">
      {pill && (
        <span
          aria-hidden
          className={cn("absolute left-0 top-0 rounded-full bg-primary", pill.slide && "year-pill")}
          style={{ transform: `translate(${pill.x}px, ${pill.y}px)`, width: pill.w, height: pill.h }}
        />
      )}
      {chips.map((chip) => {
        const on = chip.key === active;
        return (
          <Link
            key={chip.key}
            href={chip.href}
            data-chip={chip.key}
            aria-current={on ? "page" : undefined}
            className={cn(
              "rounded-full px-4 py-2 text-sm font-semibold transition-colors duration-200 focus-ring",
              on
                ? cn("text-primary-foreground", !pill && "bg-primary")
                : "bg-muted text-muted-foreground hover:bg-muted/80",
            )}
          >
            <span className="relative">{chip.label}</span>
          </Link>
        );
      })}
    </div>
  );
}
