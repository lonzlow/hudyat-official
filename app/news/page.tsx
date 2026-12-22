import Link from "next/link"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { getContentsByType } from "@/data/contents"
import { Pager, parsePage } from "@/components/layout/Pager"
import { StoryTile } from "@/components/article/StoryTile"

export const dynamic = "force-dynamic"

export const metadata = { title: "News" }

export default async function NewsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[]; page?: string }>
}) {
  const { q: rawQ, page } = await searchParams
  // "?q=a&q=b" arrives as a list; the first one counts.
  const q = [rawQ].flat()[0]
  const currentPage = parsePage(page)
  const pageSize = 9

  const { data: articles, count } = await getContentsByType(1, {
    page: currentPage,
    limit: pageSize,
    q,
  })

  const totalPages = count ? Math.ceil(count / pageSize) : 1

  return (
    <div className="container py-12">
      <h1 className="font-display text-4xl font-bold">News</h1>
      <form role="search" className="mt-6 flex gap-2">
        <label htmlFor="news-q" className="sr-only">
          Search news
        </label>
        <Input id="news-q" name="q" type="search" placeholder="Search news..." defaultValue={q} />
        <Button type="submit">Search</Button>
      </form>
      <div className="mt-8 grid grid-cols-1 gap-x-6 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
        {articles.map((article) => (
          <StoryTile key={article.id} story={article} />
        ))}
      </div>
      {articles.length === 0 && currentPage > 1 && (
        <p className="mt-12 text-center text-muted-foreground">
          There is no page {currentPage}.{" "}
          <Link
            href={q ? `/news?q=${encodeURIComponent(q)}` : "/news"}
            className="text-primary underline underline-offset-4"
          >
            Go to the first page
          </Link>
        </p>
      )}
      {articles.length === 0 && currentPage === 1 && (
        <p className="mt-12 text-center text-muted-foreground">
          {q ? `No news stories match “${q}”.` : "No news stories yet."}
        </p>
      )}
      <Pager basePath="/news" page={currentPage} totalPages={totalPages} params={{ q }} />
    </div>
  )
}
