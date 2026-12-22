import { notFound } from 'next/navigation'
import { StoryTile } from '@/components/article/StoryTile'
import Link from 'next/link'
import { getTagBySlug, getArticlesByTag, getAllTags } from '@/data/tags'

// Cached and refreshed at most once a minute (ISR); new CMS posts appear within 60 s.
export const revalidate = 60

// No paths at build time; each tag page is rendered on its first visit, then cached.
export async function generateStaticParams() {
  return []
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const tag = await getTagBySlug(slug)
  if (!tag) return { title: 'Tag Not Found' }
  return {
    title: `#${tag.name}`,
    description: `Articles tagged with ${tag.name}`,
    alternates: { canonical: `/tag/${tag.slug}` },
  }
}

export default async function TagPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const [tag, articles, allTags] = await Promise.all([
    getTagBySlug(slug),
    getArticlesByTag(slug),
    getAllTags(),
  ])

  if (!tag) notFound()

  return (
    <div className="container py-12">
      <h1 className="font-display text-4xl font-bold mb-2">#{tag.name}</h1>
      <p className="text-muted-foreground mb-8">
        {articles.length} article{articles.length !== 1 ? 's' : ''} tagged with this topic.
      </p>

      <div className="flex flex-wrap gap-2 mb-12">
        {allTags.map((t) => (
          <Link
            key={t.tag_id}
            href={`/tag/${t.slug}`}
            className={`px-3 py-1.5 rounded-full text-sm font-semibold transition-colors ${
              t.slug === tag.slug
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground hover:bg-muted/80'
            }`}
          >
            #{t.name}
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-x-6 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
        {articles.map((article) => (
          <StoryTile key={article.id} story={article} showSection />
        ))}
      </div>
    </div>
  )
}
