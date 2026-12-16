import { SECTION_NAMES } from "@/lib/sections";
import { cn } from "@/lib/utils";

const formatCardDate = (date: string) =>
  new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "Asia/Manila",
  });

/** The quiet mono line above a card's title: section (optional) and date. */
export const CardMeta = ({
  date,
  typeId,
  showSection = false,
  className,
}: {
  date: string | null;
  typeId?: number;
  showSection?: boolean;
  className?: string;
}) => {
  const section = showSection && typeId ? SECTION_NAMES[typeId] : null;
  if (!date && !section) return null;

  return (
    <p className={cn("flex items-center gap-1.5 font-mono text-[11.5px] text-muted-foreground", className)}>
      {section && <span>{section}</span>}
      {section && date && (
        <span aria-hidden className="text-muted-foreground/50">
          ·
        </span>
      )}
      {date && <time dateTime={date}>{formatCardDate(date)}</time>}
    </p>
  );
};

/** "Read · 4 min" in the card footer. "Read" darkens when the card is hovered. */
export const ReadTime = ({ minutes, className }: { minutes: number | null; className?: string }) => (
  <span className={cn("flex shrink-0 items-center gap-2 font-mono text-[11px] text-muted-foreground", className)}>
    <span className="transition-colors group-hover:text-foreground">Read</span>
    {minutes !== null && (
      <>
        <span aria-hidden className="text-muted-foreground/50">
          ·
        </span>
        <span>{minutes} min</span>
      </>
    )}
  </span>
);
