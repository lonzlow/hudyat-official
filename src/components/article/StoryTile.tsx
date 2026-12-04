import Link from "next/link";
import { ViewTransition } from "react";
import { BookmarkButton } from "./BookmarkButton";
import { Byline } from "./Byline";
import { CardMeta, ReadTime } from "./CardMeta";
import { CardPhoto } from "./CardPhoto";
import { hasRealImage } from "@/lib/images";
import { SECTION_NAMES } from "@/lib/sections";
import type { NormalizedContent } from "@/data/contents";

interface StoryTileProps {
  story: NormalizedContent;
  headingAs?: "h2" | "h3";
  showSection?: boolean;
  sizes?: string;
}

/**
 * The grid tile (News, Archive, tags, "More in…"): photo on top in a rounded, hairline-framed
 * thumbnail, then the same blog-card rhythm as FeatureRowCard.
 */
export const StoryTile = ({
  story,
  headingAs: Heading = "h2",
  showSection = false,
  sizes = "(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw",
}: StoryTileProps) => {
  const real = hasRealImage(story.image);
  const section = SECTION_NAMES[story.typeId] ?? null;

  const photo = (
    <div className="relative aspect-video w-full overflow-hidden rounded-[10px] border border-border bg-muted">
      <CardPhoto image={story.image} typeId={story.typeId} sizes={sizes} showTag={!showSection} />
    </div>
  );

  return (
    <article className="card-press group relative flex h-full flex-col">
      {real ? (
        <ViewTransition name={`photo-${story.slug}`} share="morph">
          {photo}
        </ViewTransition>
      ) : (
        photo
      )}

      <CardMeta date={story.date} typeId={story.typeId} showSection={showSection} className="mt-4" />
      <Heading className="mt-1.5 text-lg font-semibold leading-snug text-foreground text-balance break-words line-clamp-3 transition-colors duration-150 group-hover:text-primary">
        <Link href={`/article/${story.slug}`} className="outline-none after:absolute after:inset-0 after:content-['']">
          {story.title}
        </Link>
      </Heading>
      {story.excerpt && (
        <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground line-clamp-2">{story.excerpt}</p>
      )}

      <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1 pt-3">
        <Byline
          author={story.author}
          authorId={story.authorId}
          className="min-w-0 break-words text-xs font-medium text-foreground"
        />
        {/* Stays together, right-aligned, and drops to its own line when the name needs the room. */}
        <div className="ml-auto flex items-center gap-3">
          <ReadTime minutes={story.readMinutes} />
          <BookmarkButton
            item={{ slug: story.slug, title: story.title, image: story.image, section, author: story.author }}
            className="-my-2 -mr-2"
          />
        </div>
      </div>
    </article>
  );
};
