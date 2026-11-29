import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { pageWindow } from "@/lib/pagination";

interface PagerProps {
  basePath: string;
  page: number;
  totalPages: number;
  /** Extra query params to keep on every page link, e.g. { q }. */
  params?: Record<string, string | undefined>;
}

export { parsePage } from "@/lib/pagination";

export const Pager = ({ basePath, page, totalPages, params }: PagerProps) => {
  if (totalPages <= 1) return null;

  const href = (p: number) => {
    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries(params ?? {})) if (v) qs.set(k, v);
    if (p > 1) qs.set("page", String(p));
    const s = qs.toString();
    return s ? `${basePath}?${s}` : basePath;
  };

  const step = cn(buttonVariants({ variant: "ghost" }), "h-11 gap-1 px-3");

  return (
    <nav aria-label="Pages" className="mt-10 flex flex-wrap items-center justify-center gap-1">
      {page > 1 && (
        <Link href={href(page - 1)} className={step} rel="prev">
          <ChevronLeft className="h-4 w-4" aria-hidden />
          Previous
        </Link>
      )}
      {pageWindow(page, totalPages).map((p, i) =>
        p === null ? (
          <span key={`gap-${i}`} aria-hidden className="flex h-11 w-8 items-center justify-center text-muted-foreground">
            …
          </span>
        ) : (
          <Link
            key={p}
            href={href(p)}
            aria-current={p === page ? "page" : undefined}
            aria-label={`Page ${p}`}
            className={cn(
              buttonVariants({ variant: p === page ? "outline" : "ghost" }),
              "h-11 w-11 p-0 tabular-nums",
              p === page && "border-primary text-primary",
            )}
          >
            {p}
          </Link>
        ),
      )}
      {page < totalPages && (
        <Link href={href(page + 1)} className={step} rel="next">
          Next
          <ChevronRight className="h-4 w-4" aria-hidden />
        </Link>
      )}
    </nav>
  );
};
