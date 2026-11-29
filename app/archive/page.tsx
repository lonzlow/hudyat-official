import Link from 'next/link'
import { getArchiveStories } from '@/data/contents'
import { archiveFacets, selectArchive } from '@/lib/archive'
import { StoryTile } from '@/components/article/StoryTile'

export const dynamic = "force-dynamic"

export const metadata = { title: "Archive" }

export default async function ArchivePage({
  searchParams,
}: {
  searchParams: Promise<{ year?: string }>
}) {
  const { year } = await searchParams
  const stories = await getArchiveStories()
  const { years, undated, total } = archiveFacets(stories)
  const shown = selectArchive(stories, year)
  // Unknown filters fall back to "all", so the highlighted chip always matches what is listed.
  const active = year === "undated" || (year && /^\d{4}$/.test(year)) ? year : "all"

  const chip = (key: string, href: string, label: string) => (
    <Link
      key={key}
      href={href}
      className={`px-4 py-2 rounded-full text-sm font-semibold transition-colors ${
        active === key ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-muted/80'
      }`}
    >
      {label}
    </Link>
  )

  return (
    <div className="container py-12">
      <h1 className="font-display text-4xl font-bold mb-2">Archive</h1>
      <p className="text-muted-foreground mb-8">
        Every story, newest first. Undated stories are grouped at the end.
      </p>

      <div className="flex flex-wrap gap-2 mb-12">
        {chip("all", "/archive", `All (${total})`)}
        {years.map((y) => chip(String(y.year), `/archive?year=${y.year}`, `${y.year} (${y.count})`))}
        {undated > 0 && chip("undated", "/archive?year=undated", `Undated (${undated})`)}
      </div>

      {shown.length > 0 ? (
        <div className="grid grid-cols-1 gap-x-6 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
          {shown.map((article) => (
            <StoryTile key={article.id} story={article} showSection />
          ))}
        </div>
      ) : (
        <p className="text-center text-muted-foreground py-20">No stories in this group.</p>
      )}
    </div>
  )
}
