import Link from "next/link";
import { ViewTransition } from "react";
import { BookmarkButton } from "@/components/article/BookmarkButton";
import { Byline } from "@/components/article/Byline";
import { CardMeta, ReadTime } from "@/components/article/CardMeta";
import { CardPhoto } from "@/components/article/CardPhoto";
import { hasRealImage } from "@/lib/images";
import { SECTION_NAMES } from "@/lib/sections";
import { cn } from "@/lib/utils";
import type { NormalizedContent } from "@/data/contents";

interface FeatureRowCardProps {
  s: NormalizedContent;
  /** h2 when the card sits directly under the page h1 (section pages), h3 under a section heading. */
  headingAs?: "h2" | "h3";
  /** Show the section in the meta line (mixed-section lists such as Latest and Saved). */
  showSection?: boolean;
}

/**
 * The story card. Layout: a hairline-bordered box with the photo on the left (40%) from md up.
 * Inside, the quiet blog-card rhythm: mono date line, semibold title, two-line dek,
 * then byline · "Read · N min" · bookmark. Stories without a photo show the campus placeholder.
 */
export const FeatureRowCard = ({ s, headingAs: Heading = "h3", showSection = false }: FeatureRowCardProps) => {
  const real = hasRealImage(s.image);
  const section = SECTION_NAMES[s.typeId] ?? null;

  const photo = (
    <div className="relative h-48 w-full overflow-hidden bg-muted md:h-full md:min-h-[11rem]">
      <CardPhoto image={s.image} typeId={s.typeId} sizes="(max-width: 768px) 100vw, 33vw" showTag={!showSection} />
    </div>
  );

  return (
    <article
      className={cn(
        "card-press group relative overflow-hidden rounded-lg border border-border bg-card",
        "hover:border-foreground/25",
        "focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 focus-within:ring-offset-background",
      )}
    >
      <div className="grid h-full grid-cols-1 md:grid-cols-[40%_1fr]">
        {real ? (
          // Named so a real photo can travel into the article on navigation (one name per slug per page).
          <ViewTransition name={`photo-${s.slug}`} share="morph">
            {photo}
          </ViewTransition>
        ) : (
          photo
        )}

        <div className="flex h-full min-w-0 flex-col p-5 md:p-6">
          <CardMeta date={s.date} typeId={s.typeId} showSection={showSection} />
          <Heading className="mt-1.5 text-lg font-semibold leading-snug text-foreground text-balance break-words line-clamp-3 transition-colors duration-150 group-hover:text-primary">
            {/* The stretched link makes the whole card clickable with one tab stop. */}
            <Link href={`/article/${s.slug}`} className="outline-none after:absolute after:inset-0 after:content-['']">
              {s.title}
            </Link>
          </Heading>

          {s.excerpt && (
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground line-clamp-2">{s.excerpt}</p>
          )}

          <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1 pt-4">
            <Byline
              author={s.author}
              authorId={s.authorId}
              className="min-w-0 break-words text-xs font-medium text-foreground"
            />
            {/* Stays together, right-aligned, and drops to its own line when the name needs the room. */}
            <div className="ml-auto flex items-center gap-3">
              <ReadTime minutes={s.readMinutes} />
              <BookmarkButton
                item={{ slug: s.slug, title: s.title, image: s.image, section, author: s.author }}
                className="-my-2 -mr-2"
              />
            </div>
          </div>
        </div>
      </div>
    </article>
  );
};
