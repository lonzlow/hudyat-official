import { getRelatedArticles, TYPE_MAP } from '@/data/contents'
import { StoryTile } from './StoryTile'

interface RelatedArticlesProps {
  currentSlug: string
  typeId: number
}

/** "More in <section>": the article page's way back into Hudyat (Product Principle 4). */
export async function RelatedArticles({ currentSlug, typeId }: RelatedArticlesProps) {
  const articles = await getRelatedArticles(currentSlug, typeId, 4)
  const categoryName = TYPE_MAP[typeId] || 'Articles'

  if (articles.length === 0) return null

  return (
    <section className="mt-20 pt-12 border-t">
      <h2 className="font-display text-2xl md:text-3xl font-bold mb-8">More in {categoryName}</h2>
      <div className="grid grid-cols-1 gap-x-6 gap-y-10 md:grid-cols-2">
        {articles.map((article) => (
          <StoryTile key={article.id} story={article} headingAs="h3" sizes="(max-width: 768px) 100vw, 448px" />
        ))}
      </div>
    </section>
  )
}
