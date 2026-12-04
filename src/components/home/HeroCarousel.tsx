"use client";

import { useCallback, useEffect, useState, ViewTransition } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { NormalizedContent } from "@/data/contents";
import { hasRealImage, PLACEHOLDER_IMAGE } from "@/lib/images";
import { SECTION_NAMES } from "@/lib/sections";

const AUTOPLAY_MS = 6000;

const control =
  "z-20 flex h-11 w-11 items-center justify-center rounded-full text-white transition hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white";

export const HeroCarousel = ({ slides = [] }: { slides?: NormalizedContent[] }) => {
  const [index, setIndex] = useState(0);
  // Hover or keyboard focus pauses for a moment; the button pauses until pressed again.
  const [hovering, setHovering] = useState(false);
  const [userPaused, setUserPaused] = useState(false);

  // No autoplay for readers who ask for reduced motion.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setUserPaused(true);
    }
  }, []);

  const count = slides.length;
  const paused = hovering || userPaused;
  const goTo = useCallback(
    (i: number) => {
      if (count === 0) return;
      setIndex(((i % count) + count) % count);
    },
    [count],
  );

  useEffect(() => {
    if (paused || count < 2) return;
    const id = window.setInterval(() => setIndex((i) => (i + 1) % count), AUTOPLAY_MS);
    return () => window.clearInterval(id);
  }, [paused, count, index]);

  if (count === 0) return null;

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Top stories"
      className="relative w-full"
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      onFocus={() => setHovering(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setHovering(false);
      }}
    >
      <div className="relative h-[60vh] min-h-[420px] max-h-[640px] w-full overflow-hidden bg-muted">
        {slides.map((slide, i) => {
          const isActive = i === index;
          return (
            <article
              key={slide.id}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${count}`}
              inert={!isActive}
              className={`absolute inset-0 transition-opacity duration-700 ${
                isActive ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none"
              }`}
            >
              {hasRealImage(slide.image) ? (
                <>
                  {/* Named so the photo can travel into the article when the reader opens it. */}
                  <ViewTransition name={`photo-${slide.slug}`} share="morph">
                    <div className="absolute inset-0">
                      <Image
                        src={slide.image}
                        className="h-full w-full object-cover"
                        alt=""
                        fill
                        priority={i === 0}
                        sizes="100vw"
                      />
                    </div>
                  </ViewTransition>
                  <div className="absolute inset-0 bg-black/40" />
                </>
              ) : (
                <>
                  <Image src={PLACEHOLDER_IMAGE} className="h-full w-full object-cover" alt="" fill priority={i === 0} sizes="100vw" />
                  <div className="absolute inset-0 bg-black/40" />
                </>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />

              <div className="absolute inset-x-0 bottom-0 container pb-16 md:pb-20">
                <div className="max-w-3xl">
                  <span className="inline-block bg-primary px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-primary-foreground">
                    {SECTION_NAMES[slide.typeId] ?? "News"}
                  </span>
                  <h2 className="font-display text-3xl md:text-5xl lg:text-6xl font-bold leading-tight text-white mt-4 text-balance break-words">
                    <Link href={`/article/${slide.slug}`} className="hover:underline">
                      {slide.title}
                    </Link>
                  </h2>
                  <p className="mt-4 hidden md:block text-white/80 line-clamp-2 max-w-2xl">{slide.excerpt}</p>
                  <div className="mt-5 flex items-center gap-3 text-sm text-white/70">
                    <span className="font-semibold text-white">By {slide.author}</span>
                  </div>
                </div>
              </div>
            </article>
          );
        })}

        {count > 1 && (
          // All controls sit in one row under the text, so none can cover the headline.
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1">
            <button type="button" onClick={() => goTo(index - 1)} aria-label="Previous story" className={control}>
              <ChevronLeft className="h-5 w-5" aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => setUserPaused((p) => !p)}
              aria-label={userPaused ? "Play slideshow" : "Pause slideshow"}
              className={control}
            >
              {userPaused ? <Play className="h-4 w-4" aria-hidden /> : <Pause className="h-4 w-4" aria-hidden />}
            </button>
            {slides.map((s, i) => (
              <button
                key={s.id}
                type="button"
                onClick={() => goTo(i)}
                aria-label={`Show story ${i + 1} of ${count}`}
                aria-current={i === index ? "true" : undefined}
                className="flex h-11 items-center px-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white rounded"
              >
                <span
                  className={`relative block h-1.5 overflow-hidden rounded-full bg-white/30 transition-[width] duration-300 ease-out ${i === index ? "w-10" : "w-5"}`}
                >
                  {i === index && (
                    <span
                      key={index}
                      className={`absolute inset-0 origin-left bg-primary ${!paused ? "animate-[hero-progress_6s_linear_forwards]" : ""}`}
                    />
                  )}
                </span>
              </button>
            ))}
            <button type="button" onClick={() => goTo(index + 1)} aria-label="Next story" className={control}>
              <ChevronRight className="h-5 w-5" aria-hidden />
            </button>
          </div>
        )}
      </div>
    </section>
  );
};
