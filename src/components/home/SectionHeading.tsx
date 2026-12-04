import { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  action?: ReactNode;
  /** Lets a wrapping section point aria-labelledby at this heading. */
  id?: string;
  /** A small leading icon before the title. */
  icon?: ReactNode;
  size?: "md" | "lg";
}

/**
 * The broadsheet section rule: a hairline across the column with a short gold bar at its start
 * (DESIGN.md: gold lives only in the logo and this rule). Red stays free for the masthead and actions.
 */
export const SectionHeading = ({ eyebrow, title, action, id, icon, size = "md" }: SectionHeadingProps) => (
  <div className="relative mb-5 flex items-end justify-between gap-4 border-b border-foreground/15 pb-2">
    <span aria-hidden className="rule-draw absolute -bottom-px left-0 h-[3px] w-14 bg-hudyat-gold" />
    <div>
      {eyebrow && (
        <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-muted-foreground">{eyebrow}</p>
      )}
      <h2
        id={id}
        className={cn(
          "flex items-center gap-2 font-display font-bold leading-tight text-foreground",
          size === "lg" ? "text-3xl md:text-4xl" : "text-2xl md:text-3xl",
        )}
      >
        {icon}
        {title}
      </h2>
    </div>
    {action && <div className="shrink-0 pb-1">{action}</div>}
  </div>
);

/** "View all" style link for a SectionHeading action: ink, not red (One Voice Rule). */
export const sectionActionClass =
  "inline-flex min-h-11 items-center gap-1 text-xs font-bold uppercase tracking-wider text-foreground underline-offset-4 hover:underline focus-ring";
