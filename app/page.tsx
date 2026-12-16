import { HeroCarousel } from "@/components/home/HeroCarousel"
import { LatestNews } from "@/components/home/LatestNews"
import { Newsroom } from "@/components/home/Newsroom"
import { CategorySections } from "@/components/home/CategorySections"
import { getAllContents, getLatestNews } from "@/data/contents"
import { getVideos } from "@/data/videos"

// Cached and refreshed at most once a minute (ISR); new CMS posts appear within 60 s.
export const revalidate = 60

export default async function HomePage() {
  const [latestNews, latestAll, videos] = await Promise.all([
    getLatestNews(3),
    getAllContents(12),
    getVideos(),
  ])
  // Latest stories from every section, minus what the hero already shows.
  const heroIds = new Set(latestNews.map((a) => a.id))
  const latest = latestAll.filter((a) => !heroIds.has(a.id))
  // Every story appears once per page (also required for the photo morph's unique names).
  const shownIds = [...heroIds, ...latest.slice(0, 3).map((a) => a.id)]

  return (
    <>
      <h1 className="sr-only">Hudyat, the student publication of New Era University</h1>
      <HeroCarousel slides={latestNews} />

      <section className="container py-8 md:py-12">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] lg:gap-12">
          <LatestNews items={latest} />
          <Newsroom videos={videos} />
        </div>
      </section>

      <section className="container pb-16 md:pb-20">
        <CategorySections excludeIds={shownIds} />
      </section>
    </>
  )
}
