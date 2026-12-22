import Link from "next/link"
import { searchContents } from "@/data/contents"
import type { Metadata } from "next"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { CardMeta, ReadTime } from "@/components/article/CardMeta"
import { CardPhoto } from "@/components/article/CardPhoto"

const SECTIONS = [
  ["News", "/news"],
  ["Feature", "/feature"],
  ["Editorial", "/editorial"],
  ["Opinion", "/opinion"],
  ["Literary", "/literary"],
  ["Sports", "/sports"],
  ["Archive", "/archive"],
] as const

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Search",
}

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[] }>
}) {
  // "?q=a&q=b" arrives as a list; the first one counts.
  const q = [(await searchParams).q].flat()[0]

  const query = q?.trim().slice(0, 100) ?? ""

  const searchForm = (
    <form action="/search" role="search" className="mt-6 flex max-w-xl gap-2">
      <label htmlFor="search-page-q" className="sr-only">
        Search articles
      </label>
      <Input id="search-page-q" name="q" type="search" defaultValue={query} placeholder="Search articles..." />
      <Button type="submit">Search</Button>
    </form>
  )

  if (!query) {
    return (
      <div className="container py-12">
        <h1 className="font-display text-3xl font-bold">Search</h1>
        <p className="mt-2 text-muted-foreground">Search story titles across every section.</p>
        {searchForm}
      </div>
    )
  }

  const results = await searchContents(query)

  return (
    <div className="container py-12">
      <h1 className="font-display text-3xl font-bold">
        Search results for &ldquo;{query}&rdquo;
      </h1>
      <p className="mt-1 text-sm text-muted-foreground" aria-live="polite">
        {results.length} result{results.length !== 1 ? "s" : ""}
      </p>
      {searchForm}

      {results.length === 0 ? (
        <div className="mt-12 text-muted-foreground">
          <p>No story titles match &ldquo;{query}&rdquo;. Try fewer or different words, or browse a section:</p>
          <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
            {SECTIONS.map(([label, href]) => (
              <li key={href}>
                <Link href={href} className="text-primary underline underline-offset-4">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div className="mt-8 space-y-6">
          {results.map((item) => (
            <article key={item.id} className="border-b border-border pb-6">
              <Link href={`/article/${item.slug}`} className="group block">
                <div className="grid gap-5 md:grid-cols-[200px_1fr]">
                  <div className="relative aspect-[16/10] overflow-hidden rounded-[10px] border border-border bg-muted">
                    <CardPhoto image={item.image} typeId={item.typeId} sizes="200px" />
                  </div>
                  <div className="min-w-0">
                    <CardMeta date={item.date} typeId={item.typeId} showSection />
                    <h2 className="mt-1.5 text-lg font-semibold leading-snug text-foreground transition-colors duration-150 group-hover:text-primary">
                      {item.title}
                    </h2>
                    {item.excerpt && (
                      <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground line-clamp-2">{item.excerpt}</p>
                    )}
                    <div className="mt-2.5 flex items-center gap-3">
                      <span className="text-xs font-medium text-foreground">By {item.author}</span>
                      <ReadTime minutes={item.readMinutes} />
                    </div>
                  </div>
                </div>
              </Link>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
