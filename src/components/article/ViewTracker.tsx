"use client";

import { useEffect } from "react";

export function ViewTracker({ contentId }: { contentId: string | number }) {
  useEffect(() => {
    // Storage can be blocked; then the dedupe is skipped and the view is still sent.
    let tracked = false
    try {
      tracked = sessionStorage.getItem(`viewed_${contentId}`) !== null
      if (!tracked) sessionStorage.setItem(`viewed_${contentId}`, '1')
    } catch {
      // blocked storage: fall through
    }
    if (tracked) return

    fetch('/api/track-view', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contentId }),
    }).catch(() => {
      // silently fail
    })
  }, [contentId])

  return null
}
