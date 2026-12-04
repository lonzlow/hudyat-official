"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

// The in-site pages visited in this tab, oldest first; the last entry is the current page.
// "Go Back" uses browser history only when an earlier in-site page is on this trail, so a reader who
// opened a shared link is sent to the section instead of off the site.
const KEY = "hudyat:trail";

export function readTrail(): string[] {
  try {
    const trail = JSON.parse(window.sessionStorage.getItem(KEY) ?? "[]");
    return Array.isArray(trail) ? trail : [];
  } catch {
    return [];
  }
}

// Each history entry remembers its place on the trail (history.state), so going back or forward is
// told apart from a new link to a page the reader has already seen.
function recordPath(path: string) {
  const trail = readTrail();
  const saved = (window.history.state as { hudyatTrail?: unknown } | null)?.hudyatTrail;
  const index = typeof saved === "number" && saved < trail.length ? saved : trail.length;
  trail.length = index; // entries after a back/forward target are no longer reachable from it
  trail.push(path);
  try {
    window.sessionStorage.setItem(KEY, JSON.stringify(trail));
    window.history.replaceState({ ...window.history.state, hudyatTrail: index }, "");
  } catch {
    // Storage blocked: Go Back falls back to the section page.
  }
}

/** Mounted once in the shell; records every route change. */
export function RouteTrail() {
  const pathname = usePathname();
  useEffect(() => recordPath(pathname), [pathname]);
  return null;
}
