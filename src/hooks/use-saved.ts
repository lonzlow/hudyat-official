"use client";

import { useCallback, useMemo } from "react";
import { useStored } from "./use-stored";
import { SAVED_KEY, parseSaved, toggleSaved, type SavedItem } from "@/lib/saved";

/** The reader's saved stories, shared live across every bookmark button and the /saved page. */
export function useSaved() {
  const [raw, setRaw] = useStored(SAVED_KEY);
  const items = useMemo(() => parseSaved(raw), [raw]);

  const isSaved = useCallback((slug: string) => items.some((i) => i.slug === slug), [items]);

  const toggle = useCallback(
    (item: Omit<SavedItem, "savedAt">) => {
      const { next, saved } = toggleSaved(items, item);
      setRaw(next.length ? JSON.stringify(next) : null);
      return saved;
    },
    [items, setRaw],
  );

  return { items, isSaved, toggle };
}
