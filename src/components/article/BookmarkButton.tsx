"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Bookmark } from "lucide-react";
import { toast } from "sonner";
import { useSaved } from "@/hooks/use-saved";
import { SAVED_ADDED_EVENT, type SavedItem } from "@/lib/saved";
import { cn } from "@/lib/utils";

interface BookmarkButtonProps {
  item: Omit<SavedItem, "savedAt">;
  className?: string;
}

/** Save a story for later on this device. Sits above a card's stretched link (z-10). */
export const BookmarkButton = ({ item, className }: BookmarkButtonProps) => {
  const { isSaved, toggle } = useSaved();
  const router = useRouter();
  const saved = isSaved(item.slug);
  // Bumped on each press so the icon remounts and the pop plays again.
  const [presses, setPresses] = useState(0);

  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={`Save for later: ${item.title}`}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        const nowSaved = toggle(item);
        setPresses((n) => n + 1);
        if (nowSaved) {
          window.dispatchEvent(new Event(SAVED_ADDED_EVENT));
          toast("Saved for later", {
            description: "Find it any time under Saved.",
            action: { label: "View saved", onClick: () => router.push("/saved") },
          });
        } else {
          toast("Removed from saved");
        }
      }}
      className={cn(
        "relative z-10 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-colors",
        "hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        saved ? "text-primary" : "text-muted-foreground hover:text-foreground",
        className,
      )}
    >
      <Bookmark
        key={presses}
        aria-hidden
        className={cn("h-5 w-5", saved && "fill-current", presses > 0 && "animate-pop")}
      />
    </button>
  );
};
