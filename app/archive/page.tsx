import { getArchiveStories } from '@/data/contents'
import { archiveFacets, selectArchive } from '@/lib/archive'
import { StoryTile } from '@/components/article/StoryTile'
import { YearChips, type YearChip } from './YearChips'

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

  const chips: YearChip[] = [
    { key: "all", href: "/archive", label: `All (${total})` },
    ...years.map((y) => ({ key: String(y.year), href: `/archive?year=${y.year}`, label: `${y.year} (${y.count})` })),
    ...(undated > 0 ? [{ key: "undated", href: "/archive?year=undated", label: `Undated (${undated})` }] : []),
  ]

  return (
    <div className="container py-12">
      <h1 className="font-display text-4xl font-bold mb-2">Archive</h1>
      <p className="text-muted-foreground mb-8">
        Every story, newest first. Undated stories are grouped at the end.
      </p>

      <YearChips chips={chips} active={active} />

      {/* key: a new year remounts the list, so it fades in instead of swapping in place. */}
      <div key={active} className="animate-in fade-in duration-200">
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
    </div>
  )
}
