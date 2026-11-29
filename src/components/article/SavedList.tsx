"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { Bookmark } from "lucide-react";
import { useSaved } from "@/hooks/use-saved";
import { FeatureRowCard } from "@/components/home/FeatureRowCard";
import { SECTION_NAMES } from "@/lib/sections";
import type { SavedItem } from "@/lib/saved";
import type { NormalizedContent } from "@/data/contents";

const noSubscribe = () => () => {};

const typeIdFor = (section: string | null) =>
  Number(Object.entries(SECTION_NAMES).find(([, name]) => name === section)?.[0] ?? 0);

/** A saved snapshot shaped like a story, so it renders with the same card as everywhere else. */
const toStory = (item: SavedItem): NormalizedContent => ({
  id: item.slug,
  title: item.title,
  slug: item.slug,
  excerpt: null,
  date: null,
  author: item.author,
  authorId: null,
  image: item.image,
  typeId: typeIdFor(item.section),
  readMinutes: null,
});

export const SavedList = () => {
  const { items } = useSaved();
  // Saved stories live in this browser only; render after hydration so the list never flashes empty.
  const hydrated = useSyncExternalStore(noSubscribe, () => true, () => false);

  if (!hydrated) return <div className="min-h-[40vh]" aria-busy="true" />;

  if (items.length === 0) {
    return (
      <div className="max-w-xl py-10">
        <Bookmark className="h-8 w-8 text-muted-foreground" aria-hidden />
        <p className="mt-4 font-display text-2xl font-bold">Nothing saved yet</p>
        <p className="mt-2 text-muted-foreground">
          Tap the bookmark on any story to keep it here for later. Saved stories stay on this device; no account needed.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex min-h-11 items-center rounded-md bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
        >
          Browse the front page
        </Link>
      </div>
    );
  }

  return (
    <>
      <p className="mb-2 text-sm text-muted-foreground" aria-live="polite">
        {items.length} {items.length === 1 ? "story" : "stories"} saved on this device.
      </p>
      <div className="space-y-6">
        {items.map((item) => (
          <FeatureRowCard key={item.slug} s={toStory(item)} showSection headingAs="h2" />
        ))}
      </div>
    </>
  );
};
