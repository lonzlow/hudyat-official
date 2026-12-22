"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { ArrowRight, Loader2, X } from "lucide-react";
import { DialogOverlay, DialogPortal, DialogTitle } from "@/components/ui/dialog";
import { Command, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { cn } from "@/lib/utils";
import { hasRealImage } from "@/lib/images";
import { SECTION_NAMES } from "@/lib/sections";

interface SearchResult {
  id: string;
  title: string;
  slug: string;
  date: string | null;
  image: string;
  typeId: number;
}

/**
 * Instant search: opens from the header, "/" or Ctrl/⌘+K. Results come from /api/search (title and
 * summary matches), with arrow-key navigation, Enter to open, and a close button or Escape to leave.
 * Sits near the top on phones so the on-screen keyboard never covers the results.
 */
export const SearchPalette = ({
  open,
  onOpenChange,
  instant = false,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Opened from the keyboard: no open or close animation. */
  instant?: boolean;
}) => {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const query = q.trim();

  useEffect(() => {
    if (!open || !query) {
      setResults([]);
      setLoading(false);
      return;
    }
    const controller = new AbortController();
    setLoading(true);
    setFailed(false);
    const timer = window.setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`, { signal: controller.signal });
        if (!res.ok) throw new Error(`Search failed: ${res.status}`);
        setResults(await res.json());
      } catch (error) {
        if (controller.signal.aborted) return;
        console.error("Search error:", error);
        setResults([]);
        setFailed(true);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 250);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query, open]);

  const go = (href: string) => {
    onOpenChange(false);
    setQ("");
    router.push(href);
  };

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPortal>
        <DialogOverlay className={instant ? "!animate-none" : undefined} />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          className={cn(
            "fixed inset-x-2 top-2 z-50 mx-auto max-w-xl overflow-hidden rounded-lg border bg-popover text-popover-foreground shadow-lg duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=open]:slide-in-from-top-2 sm:top-[12vh]",
            instant && "!animate-none",
          )}
        >
          <DialogTitle className="sr-only">Search Hudyat</DialogTitle>
          <DialogPrimitive.Close
            aria-label="Close search"
            className="absolute right-1 top-1 z-10 flex h-11 w-11 items-center justify-center rounded-md text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X className="h-4 w-4" aria-hidden />
          </DialogPrimitive.Close>
          <Command shouldFilter={false} label="Search Hudyat" className="rounded-none">
            {/* text-base: iOS Safari zooms into inputs smaller than 16px. pr-12 keeps text clear of the close button. */}
            <CommandInput value={q} onValueChange={setQ} placeholder="Search stories…" className="h-14 pr-12 text-base" />
            <CommandList className="max-h-[min(60vh,28rem)]">
              {!query && (
                <p className="px-4 py-6 text-sm text-muted-foreground">
                  Search every Hudyat story. Tip: press{" "}
                  <kbd className="rounded border px-1.5 font-sans text-xs">/</kbd> on any page to start.
                </p>
              )}

              {query && loading && results.length === 0 && (
                <p className="flex items-center gap-2 px-4 py-6 text-sm text-muted-foreground" role="status">
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Searching…
                </p>
              )}

              {query && !loading && results.length === 0 && (
                <p className="px-4 py-6 text-sm text-muted-foreground" role="status">
                  {failed ? (
                    "Search isn't working right now. Please try again in a moment."
                  ) : (
                    <>No stories match &ldquo;{query}&rdquo;. Try fewer or different words.</>
                  )}
                </p>
              )}

              {results.length > 0 && (
                <CommandGroup heading="Stories" className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:pt-2">
                  {results.map((r) => (
                    <CommandItem
                      key={r.id}
                      value={r.slug}
                      onSelect={() => go(`/article/${r.slug}`)}
                      className="gap-3 px-2 py-2.5 data-[selected=true]:bg-muted data-[selected=true]:text-foreground"
                    >
                      <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded bg-muted">
                        {hasRealImage(r.image) && (
                          <Image src={r.image} alt="" fill sizes="48px" className="object-cover" />
                        )}
                      </span>
                      <span className="min-w-0">
                        <span className="block font-display text-[15px] font-bold leading-snug line-clamp-2">{r.title}</span>
                        <span className="mt-0.5 block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                          {[
                            SECTION_NAMES[r.typeId],
                            r.date &&
                              new Date(r.date).toLocaleDateString("en-US", {
                                month: "short",
                                day: "numeric",
                                year: "numeric",
                                timeZone: "Asia/Manila",
                              }),
                          ]
                            .filter(Boolean)
                            .join(" · ")}
                        </span>
                      </span>
                    </CommandItem>
                  ))}
                </CommandGroup>
              )}

              {query && (
                <CommandGroup className="border-t">
                  <CommandItem
                    value="__all-results"
                    onSelect={() => go(`/search?q=${encodeURIComponent(query)}`)}
                    className="justify-between px-3 py-3 text-sm font-semibold data-[selected=true]:bg-muted data-[selected=true]:text-foreground"
                  >
                    <span>
                      See all results for &ldquo;{query}&rdquo;
                    </span>
                    <ArrowRight className="h-4 w-4" aria-hidden />
                  </CommandItem>
                </CommandGroup>
              )}
            </CommandList>
          </Command>
        </DialogPrimitive.Content>
      </DialogPortal>
    </DialogPrimitive.Root>
  );
};
