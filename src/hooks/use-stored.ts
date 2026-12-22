"use client";

import { useCallback, useSyncExternalStore } from "react";

const SAME_TAB_EVENT = "hudyat:stored";

const read = (key: string): string | null => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null; // private mode or blocked storage: behave as if nothing is saved
  }
};

/**
 * A localStorage value as React state, shared across components and tabs.
 * The server snapshot is null, so the first render matches SSR and the stored value
 * arrives right after hydration (no mismatch warning).
 */
export function useStored(key: string): [string | null, (next: string | null) => void] {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const onStorage = (e: StorageEvent) => {
        if (e.key === key) onChange();
      };
      const onSameTab = (e: Event) => {
        if ((e as CustomEvent<string>).detail === key) onChange();
      };
      window.addEventListener("storage", onStorage);
      window.addEventListener(SAME_TAB_EVENT, onSameTab);
      return () => {
        window.removeEventListener("storage", onStorage);
        window.removeEventListener(SAME_TAB_EVENT, onSameTab);
      };
    },
    [key],
  );

  const value = useSyncExternalStore(subscribe, () => read(key), () => null);

  const set = useCallback(
    (next: string | null) => {
      try {
        if (next === null) localStorage.removeItem(key);
        else localStorage.setItem(key, next);
      } catch {
        // storage full or blocked: the UI still updates for this page view below
      }
      window.dispatchEvent(new CustomEvent(SAME_TAB_EVENT, { detail: key }));
    },
    [key],
  );

  return [value, set];
}
