"use client";

import { useEffect, useRef } from "react";

/**
 * A thin red line at the top of the viewport that fills as the reader moves through the story.
 * Browsers with scroll-driven animations run it in CSS (.reading-progress in globals.css);
 * the rest (mainly Firefox) get this rAF-throttled scroll listener.
 */
export const ReadingProgress = () => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || CSS.supports("animation-timeline: scroll()")) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      el.style.transform = `scaleX(${progress})`;
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden
      className="reading-progress pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px] bg-primary"
    />
  );
};
