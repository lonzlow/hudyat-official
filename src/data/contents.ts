import 'server-only'
import { cache } from 'react'
import { unstable_cache } from 'next/cache'
import { createServerClient } from '@/lib/supabase/server'
import { escapeLike } from '@/lib/escape-like'
import { PLACEHOLDER_IMAGE } from '@/lib/images'
import { readingMinutes } from '@/lib/reading'
import { decodeSlug } from '@/lib/slug'
import type { Database } from '@/types/supabase'

type ContentRow = Database['public']['Tables']['contents']['Row'] & {
  authors: Pick<Database['public']['Tables']['authors']['Row'], 'author_name'> | null
  images: Pick<Database['public']['Tables']['images']['Row'], 'image_link'> | null
}

export interface NormalizedContent {
  id: string
  title: string
  slug: string
  excerpt: string | null
  date: string | null
  author: string
  /** null for "Hudyat Staff" fallbacks: those bylines are not links. */
  authorId: number | null
  image: string
  typeId: number
  /** Estimated reading time; null when the story has no body text. */
  readMinutes: number | null
}

export interface NormalizedContentFull extends NormalizedContent {
  paragraph: string | null
  type_id: number
}

/** A date the browser and feeds can parse, else null ("invalid" would crash toISOString on the article page). */
export const cleanDate = (d: string | null | undefined): string | null =>
  d && !Number.isNaN(Date.parse(d)) ? d : null

export function mapRow(item: ContentRow, defaultAuthor?: string): NormalizedContent {
  const rawAuthor = item.authors
  const rawImages = item.images
  return {
    id: item.content_id.toString(),
    title: item.title,
    slug: item.slug,
    excerpt: item.excerpt || null,
    date: cleanDate(item.date),
    author: rawAuthor?.author_name || defaultAuthor || 'Hudyat Staff',
    authorId: rawAuthor?.author_name ? item.author_id ?? null : null,
    image: rawImages?.image_link || PLACEHOLDER_IMAGE,
    typeId: item.type_id,
    readMinutes: readingMinutes(item.paragraph),
  }
}

function mapRowFull(item: ContentRow & { paragraph: string | null }): NormalizedContentFull {
  const base = mapRow(item)
  return {
    ...base,
    paragraph: item.paragraph,
    type_id: item.type_id,
  }
}

/** Throw Supabase errors so the route's error.tsx renders, instead of an empty page or a fake 404. */
export function orThrow<T>({ data, error }: { data: T; error: unknown }): T {
  if (error) throw error
  return data
}

// shortcut: undated stories tie and come back in no guaranteed order; add a content_id tiebreaker if paginated lists ever repeat or skip one.
export const NEWEST_FIRST = { ascending: false, nullsFirst: false } as const

// paragraph is read only to compute readMinutes on the server; cards never receive the body itself.
export const DEFAULT_SELECT = `content_id, title, excerpt, paragraph, date, slug, type_id, author_id, authors(author_name), images(image_link)`
const FULL_SELECT = `content_id, title, excerpt, paragraph, date, slug, type_id, author_id, authors(author_name), images(image_link)`

export async function getContentsByType(
  typeId: number,
  opts?: { limit?: number; page?: number; q?: string; defaultAuthor?: string; withCount?: boolean }
): Promise<{ data: NormalizedContent[]; count: number | null }> {
  const supabase = createServerClient()
  const pageSize = opts?.limit ?? 9
  const page = opts?.page ?? 1
  const from = (page - 1) * pageSize

  let query = supabase
    .from('contents')
    .select(DEFAULT_SELECT, opts?.withCount === false ? undefined : { count: 'exact' })
    .eq('type_id', typeId)

  if (opts?.q) {
    query = query.ilike('title', `%${escapeLike(opts.q)}%`)
  }

  const { data, count, error } = await query
    .order('date', NEWEST_FIRST)
    .range(from, from + pageSize - 1)
  // PGRST103: a page past the last one. That is an empty list, not a failure.
  if (error?.code === 'PGRST103') return { data: [], count: null }
  if (error) throw error

  return {
    data: (data || []).map((item) => mapRow(item as unknown as ContentRow, opts?.defaultAuthor)),
    count,
  }
}

// cache(): generateMetadata and the page both call this; one query per request.
export const getContentBySlug = cache(async (slug: string): Promise<NormalizedContentFull | null> => {
  const supabase = createServerClient()
  const data = orThrow(
    await supabase.from('contents').select(FULL_SELECT).eq('slug', decodeSlug(slug)).maybeSingle()
  )

  if (!data) return null
  return mapRowFull(data as unknown as ContentRow & { paragraph: string | null })
})

export async function getLatestNews(limit = 9): Promise<NormalizedContent[]> {
  const supabase = createServerClient()
  const data = orThrow(
    await supabase
      .from('contents')
      .select(DEFAULT_SELECT)
      .eq('type_id', 1)
      .order('date', NEWEST_FIRST)
      .limit(limit)
  )

  return (data || []).map((item) => mapRow(item as unknown as ContentRow))
}

export async function searchContents(
  q: string,
  opts?: { limit?: number; defaultAuthor?: string }
): Promise<NormalizedContent[]> {
  const supabase = createServerClient()
  const pattern = `%${escapeLike(q.slice(0, 100))}%`
  const limit = opts?.limit ?? 20
  const matching = (column: 'title' | 'excerpt') =>
    supabase.from('contents').select(DEFAULT_SELECT).ilike(column, pattern).order('date', NEWEST_FIRST).limit(limit)
  // Headline matches come first, then summary matches; each group is newest first.
  const [titles, excerpts] = await Promise.all([matching('title'), matching('excerpt')])
  const rows = [...(orThrow(titles) || []), ...(orThrow(excerpts) || [])]
  const unique = new Map<number, (typeof rows)[number]>()
  for (const row of rows) if (!unique.has(row.content_id)) unique.set(row.content_id, row)

  return [...unique.values()]
    .slice(0, limit)
    .map((item) => mapRow(item as unknown as ContentRow, opts?.defaultAuthor))
}

export { SECTION_NAMES as TYPE_MAP } from '@/lib/sections'

export async function getAllContents(limit = 20): Promise<(NormalizedContent & { type_id: number })[]> {
  const supabase = createServerClient()
  const data = orThrow(
    await supabase
      .from('contents')
      .select(DEFAULT_SELECT)
      .order('date', NEWEST_FIRST)
      .limit(limit)
  )

  return (data || []).map((item) => {
    const row = item as unknown as ContentRow
    return { ...mapRow(row), type_id: row.type_id }
  })
}

export type Author = { id: number; name: string; avatarUrl: string | null }

// cache(): generateMetadata and the page both call this; one query per request.
export const getAuthorById = cache(async (id: number): Promise<Author | null> => {
  const supabase = createServerClient()
  // The generated types list authors.avatar_url, but the live table has no such column (checked 2026-11-27),
  // so author pages show initials. Add the column and select it here to show photos.
  const data = orThrow(
    await supabase.from('authors').select('author_id, author_name').eq('author_id', id).maybeSingle()
  )
  return data ? { id: data.author_id, name: data.author_name, avatarUrl: null } : null
})

export async function getContentsByAuthor(authorId: number, limit = 50): Promise<NormalizedContent[]> {
  const supabase = createServerClient()
  const data = orThrow(
    await supabase
      .from('contents')
      .select(DEFAULT_SELECT)
      .eq('author_id', authorId)
      .order('date', NEWEST_FIRST)
      .limit(limit)
  )
  return (data || []).map((item) => mapRow(item as unknown as ContentRow))
}

export async function getSitemapArticles(): Promise<{ slug: string; date: string | null }[]> {
  const supabase = createServerClient()
  // shortcut: one sitemap caps at 5000 URLs; split with generateSitemaps past that.
  const data = orThrow(
    await supabase.from('contents').select('slug, date').order('date', NEWEST_FIRST).limit(5000)
  )
  return (data ?? []).map((r) => ({ slug: r.slug, date: cleanDate(r.date) }))
}

export async function getRelatedArticles(
  currentSlug: string,
  typeId: number,
  limit = 4
): Promise<NormalizedContent[]> {
  const supabase = createServerClient()
  const data = orThrow(
    await supabase
      .from('contents')
      .select(DEFAULT_SELECT)
      .eq('type_id', typeId)
      .neq('slug', currentSlug)
      .order('date', NEWEST_FIRST)
      .limit(limit)
  )

  return (data || []).map((item) => mapRow(item as unknown as ContentRow))
}

// Every story, newest first; undated stories come last (NEWEST_FIRST). The archive groups them in the page.
// shortcut: one query capped at 1000 stories; add paging before the archive passes that size.
// unstable_cache: the archive reads every story's text, so it is refetched at most once a minute.
export const getArchiveStories = unstable_cache(
  async (): Promise<NormalizedContent[]> => {
    const supabase = createServerClient()
    const data = orThrow(
      await supabase.from('contents').select(DEFAULT_SELECT).order('date', NEWEST_FIRST).limit(1000)
    )
    return (data || []).map((item) => mapRow(item as unknown as ContentRow))
  },
  ['archive-stories'],
  { revalidate: 60 },
)

export async function getHomepageCategoryGrids(limit = 3): Promise<Record<string, NormalizedContent[]>> {
  const grid = (typeId: number) => getContentsByType(typeId, { limit, withCount: false })
  const [features, editorials, opinions, literary, sports] = await Promise.all([
    grid(2),
    grid(3),
    grid(4),
    grid(5),
    grid(6),
  ])

  return {
    features: features.data,
    editorials: editorials.data,
    opinions: opinions.data,
    literary: literary.data,
    sports: sports.data,
  }
}
