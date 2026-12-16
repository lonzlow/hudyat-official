import Image from "next/image"
import { notFound, permanentRedirect } from "next/navigation"
import type { Metadata } from "next"
import { getAuthorById, getContentsByAuthor } from "@/data/contents"
import { FeatureRowCard } from "@/components/home/FeatureRowCard"
import { authorHref, parseAuthorId } from "@/lib/authors"

// Cached and refreshed at most once a minute (ISR), like the article pages.
export const revalidate = 60

export async function generateStaticParams() {
  return []
}

interface PageProps {
  params: Promise<{ slug: string }>
}

async function loadAuthor(slug: string) {
  const id = parseAuthorId(slug)
  return id ? getAuthorById(id) : null
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const author = await loadAuthor((await params).slug)
  if (!author) return { title: "Author Not Found" }
  return {
    title: author.name,
    description: `Stories by ${author.name} for Hudyat, the student publication of New Era University.`,
    alternates: { canonical: authorHref(author.id, author.name) },
  }
}

/** Only hosts next.config.ts allows can go through next/image; anything else falls back to initials. */
const canOptimize = (url: string) => url.startsWith("/") || /^https:\/\/[^/]+\.supabase\.co\//.test(url)

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("")

export default async function AuthorPage({ params }: PageProps) {
  const { slug } = await params
  const author = await loadAuthor(slug)
  if (!author) notFound()

  // /author/12 or an old name in the URL → the one canonical address.
  const canonical = authorHref(author.id, author.name)
  if (`/author/${slug}` !== canonical) permanentRedirect(canonical)

  const stories = await getContentsByAuthor(author.id)

  return (
    <div className="container py-10 md:py-14">
      <header className="relative mb-10 flex items-center gap-5 border-b border-foreground/15 pb-6">
        <span aria-hidden className="absolute -bottom-px left-0 h-[3px] w-20 bg-hudyat-gold" />
        <span className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full bg-foreground font-display text-2xl font-bold text-background md:h-24 md:w-24">
          {author.avatarUrl && canOptimize(author.avatarUrl) ? (
            <Image src={author.avatarUrl} alt="" fill sizes="96px" className="object-cover" />
          ) : (
            <span aria-hidden>{initials(author.name)}</span>
          )}
        </span>
        <div className="min-w-0">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-muted-foreground">Hudyat writer</p>
          <h1 className="font-display text-4xl font-bold leading-tight text-balance break-words md:text-6xl">{author.name}</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {stories.length} {stories.length === 1 ? "story" : "stories"}
          </p>
        </div>
      </header>

      {stories.length === 0 ? (
        <p className="text-muted-foreground">No published stories yet.</p>
      ) : (
        <div className="space-y-6">
          {stories.map((story) => (
            <FeatureRowCard key={story.id} s={story} showSection headingAs="h2" />
          ))}
        </div>
      )}
    </div>
  )
}
