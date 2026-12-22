"use client";

import { useEffect } from "react";
import { useStored } from "@/hooks/use-stored";
import { cn } from "@/lib/utils";

/** Must match the inline script in app/layout.tsx and the html[data-text-size] rules in globals.css. */
export const TEXT_SIZE_KEY = "hudyat:text-size";

const SIZES = [
  { value: "standard", label: "Standard text size", glyph: "text-xs" },
  { value: "large", label: "Large text size", glyph: "text-sm" },
  { value: "larger", label: "Larger text size", glyph: "text-base" },
] as const;

type Size = (typeof SIZES)[number]["value"];
const isSize = (v: string | null): v is Size => SIZES.some((s) => s.value === v);

/** Three-step text size for the article body, remembered on this device. */
export const TextSizeControl = () => {
  const [stored, setStored] = useStored(TEXT_SIZE_KEY);
  const size: Size = isSize(stored) ? stored : "standard";

  // Keep <html data-text-size> in step; the layout script sets it before first paint.
  useEffect(() => {
    if (size === "standard") delete document.documentElement.dataset.textSize;
    else document.documentElement.dataset.textSize = size;
  }, [size]);

  return (
    <div role="group" aria-label="Text size" className="inline-flex items-center rounded-md border border-border">
      {SIZES.map((s) => (
        <button
          key={s.value}
          type="button"
          aria-label={s.label}
          aria-pressed={size === s.value}
          onClick={() => setStored(s.value === "standard" ? null : s.value)}
          className={cn(
            "flex h-11 w-11 items-center justify-center font-display font-bold transition-colors first:rounded-l-md last:rounded-r-md",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            size === s.value ? "bg-foreground text-background" : "text-muted-foreground hover:bg-muted hover:text-foreground",
          )}
        >
          <span className={s.glyph} aria-hidden>
            A
          </span>
        </button>
      ))}
    </div>
  );
};
