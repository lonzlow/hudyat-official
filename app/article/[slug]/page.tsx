import Link from "next/link";
import { House, Clock, ArrowRight } from "lucide-react";
import { getContentBySlug, TYPE_MAP } from "@/data/contents";
import { notFound } from "next/navigation";
import { BackButton } from "./BackButton";
import { ShareButtons } from "@/components/article/ShareButtons";
import { RelatedArticles } from "@/components/article/RelatedArticles";
import { TagBadges } from "@/components/article/TagBadges";
import { ViewTracker } from "@/components/article/ViewTracker";
import { StoryPhoto } from "@/components/article/StoryPhoto";
import { ReadingProgress } from "@/components/article/ReadingProgress";
import { TextSizeControl } from "@/components/article/TextSizeControl";
import { BookmarkButton } from "@/components/article/BookmarkButton";
import { Byline } from "@/components/article/Byline";
import { isHtmlBody, sanitizeBodyHtml, stripSourceMarkers } from "@/lib/article-body";
import { SITE_URL, SITE_NAME } from "@/lib/site";
import { hasRealImage, PLACEHOLDER_IMAGE } from "@/lib/images";
import { authorHref } from "@/lib/authors";
import type { Metadata } from "next";

// Cached and refreshed at most once a minute (ISR); new CMS posts appear within 60 s.
export const revalidate = 60

// No paths at build time; each article is rendered on its first visit, then cached like the rest.
export async function generateStaticParams() {
  return []
}

interface PageProps {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const article = await getContentBySlug(slug)
  if (!article) return { title: "Article Not Found" }
  // The link-preview image comes from ./opengraph-image.tsx (a branded share card).
  return {
    title: article.title,
    description: article.excerpt || undefined,
    alternates: { canonical: `/article/${article.slug}` },
    openGraph: {
      title: article.title,
      description: article.excerpt || undefined,
      type: "article",
      siteName: SITE_NAME,
      url: `/article/${article.slug}`,
      ...(article.date ? { publishedTime: new Date(article.date).toISOString() } : {}),
      authors: [article.author],
      ...(TYPE_MAP[article.type_id] ? { section: TYPE_MAP[article.type_id] } : {}),
    },
    twitter: { card: "summary_large_image" },
  }
}

/** Structured-data image: the cover photo, or the wordmark when there is none. */
const shareImage = (image: string) => (image === PLACEHOLDER_IMAGE ? "/hudyat-wordmark.png" : image);

/** Text for comparing the dek with the opening: tags out, common entities decoded, spacing collapsed. */
const normalizeText = (s: string) =>
  s
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();

/** Stored body → paragraphs. Older articles are plain text or a JSON list; CMS ones are HTML (handled apart). */
function parseParagraphs(raw: string | null): string[] {
  if (!raw) return [];
  const trimmed = raw.trim();
  // Only a JSON list of strings starts with ["; "[Editor's note] …" is plain text.
  if (trimmed.startsWith('["')) {
    try {
      const parsed = JSON.parse(trimmed);
      return (Array.isArray(parsed) ? parsed : [parsed]).map(String);
    } catch {
      return trimmed
        .replace(/^\[|\]$/g, "")
        .split('", "')
        .map((p) => p.replace(/^"|"$/g, "").trim())
        .filter(Boolean);
    }
  }
  return trimmed.split(/\n+/).filter(Boolean);
}

export default async function ArticlePage({ params }: PageProps) {
  const { slug } = await params
  const article = await getContentBySlug(slug)

  if (!article) {
    notFound()
  }

  const date =
    article.date && article.date.trim() !== "" && article.date.toLowerCase() !== "invalid" ? article.date : null;

  // Articles published from the CMS are HTML; older ones are plain text or a JSON list.
  // Source markers such as "[1.1]" are dropped before the body or dek is read.
  const body = stripSourceMarkers(article.paragraph);
  const bodyHtml = isHtmlBody(body) ? sanitizeBodyHtml(body) : null;
  const parsedParagraphs = bodyHtml ? [] : parseParagraphs(body);
  const excerpt = stripSourceMarkers(article.excerpt);
  // The dek is hidden when the story's opening already says it.
  const dek = excerpt ? normalizeText(excerpt).replace(/(\.\.\.|…)$/, "") : "";
  const showDek = dek !== "" && !normalizeText(bodyHtml ?? parsedParagraphs[0] ?? "").startsWith(dek);

  const hero = hasRealImage(article.image) ? (
    <StoryPhoto
      slug={article.slug}
      src={article.image}
      sizes="(max-width: 896px) 100vw, 896px"
      priority
      className="rounded-md"
    />
  ) : null;

  // Same estimate as the story cards (src/lib/reading.ts), so "Read · N min" matches here.
  const readMinutes = article.readMinutes;
  const sectionName = TYPE_MAP[article.type_id];
  const sectionHref = sectionName ? `/${sectionName.toLowerCase()}` : "/news";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: article.title,
    ...(article.excerpt ? { description: article.excerpt } : {}),
    image: [new URL(shareImage(article.image), SITE_URL).toString()],
    ...(date ? { datePublished: new Date(date).toISOString() } : {}),
    author: [
      {
        "@type": "Person",
        name: article.author,
        ...(article.authorId ? { url: `${SITE_URL}${authorHref(article.authorId, article.author)}` } : {}),
      },
    ],
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      logo: { "@type": "ImageObject", url: `${SITE_URL}/hudyat-wordmark.png` },
    },
    mainEntityOfPage: `${SITE_URL}/article/${article.slug}`,
    ...(sectionName ? { articleSection: sectionName } : {}),
  };

  return (
    <article className="bg-background min-h-screen">
      <script
        type="application/ld+json"
        // Escape "<" so article text can never close the script tag.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <ReadingProgress />
      <ViewTracker contentId={article.id} />
      <div className="container max-w-4xl py-8 md:py-16">
        <header className="mb-8 space-y-5">
          <div className="flex items-center gap-4">
            <BackButton fallback={sectionHref} />
            <Link
              href="/"
              className="hidden md:inline-flex min-h-11 items-center gap-2 text-xs font-bold uppercase tracking-widest text-muted-foreground transition-colors hover:text-foreground"
            >
              <House className="h-4 w-4" aria-hidden /> Home
            </Link>
          </div>

          {sectionName && (
            <Link
              href={`/${sectionName.toLowerCase()}`}
              className="inline-flex min-h-11 items-center text-xs font-bold uppercase tracking-[0.25em] text-primary underline-offset-4 hover:underline"
            >
              {sectionName}
            </Link>
          )}

          <h1 className="headline-reveal font-display text-[2.5rem] font-bold leading-[1.05] text-balance break-words hyphens-auto md:text-7xl">
            {article.title}
          </h1>

          {showDek && excerpt && (
            <p className="max-w-[60ch] text-lg leading-relaxed text-muted-foreground md:text-xl">{excerpt}</p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 border-y border-foreground/15 py-3">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <span className="text-sm font-semibold uppercase">
                By <Byline author={article.author} authorId={article.authorId} />
              </span>
              {date && (
                <time dateTime={date} className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground">
                  {new Date(date).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                    timeZone: "Asia/Manila",
                  })}
                </time>
              )}
              {readMinutes !== null && (
                <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground">
                  <Clock className="h-4 w-4" aria-hidden />
                  {readMinutes} min read
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <TextSizeControl />
              <BookmarkButton
                item={{
                  slug: article.slug,
                  title: article.title,
                  image: article.image,
                  section: sectionName ?? null,
                  author: article.author,
                }}
              />
            </div>
          </div>
        </header>

        {bodyHtml ? (
          <>
            {hero && <div className="mb-10">{hero}</div>}
            <div
              className="article-body prose dark:prose-invert max-w-[52ch] prose-p:leading-[1.7] prose-img:rounded-md prose-a:text-primary"
              dangerouslySetInnerHTML={{ __html: bodyHtml }}
            />
          </>
        ) : (
          /* Phones: first paragraph, then hero, then the rest. Desktop: hero first. */
          <div className="flex flex-col">
            {parsedParagraphs.length > 0 ? (
              <>
                <div className="article-body order-1 mb-8 max-w-[52ch] md:order-2">
                  <p className="drop-cap">{parsedParagraphs[0]}</p>
                </div>

                {hero && <div className="order-2 mb-10 md:order-1">{hero}</div>}

                {parsedParagraphs.length > 1 && (
                  <div className="article-body order-3 max-w-[52ch] space-y-8">
                    {parsedParagraphs.slice(1).map((para, i) => (
                      <p key={i}>{para}</p>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <>
                {hero && <div className="order-2 mb-10 md:order-1">{hero}</div>}
                <p className="order-1 py-20 text-center text-muted-foreground">This article has no content.</p>
              </>
            )}
          </div>
        )}

        <div className="mt-14">
          <ShareButtons title={article.title} slug={article.slug} />
        </div>

        <div className="mt-12">
          <TagBadges contentId={article.id} />
        </div>

        <RelatedArticles currentSlug={article.slug} typeId={article.type_id} />

        <footer className="mt-24 flex flex-col items-center gap-6 border-t pt-12">
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-muted-foreground">End of Story</p>
          {/* Always stays on the site, unlike browser history, which can lead to a previous site. */}
          <Link
            href={sectionHref}
            className="focus-ring inline-flex min-h-11 items-center gap-2 rounded-md border px-5 text-sm font-semibold transition-colors hover:bg-muted"
          >
            {sectionName ? `All ${sectionName} stories` : "All news"} <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </footer>
      </div>
    </article>
  );
}
