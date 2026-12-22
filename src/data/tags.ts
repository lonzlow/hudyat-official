import 'server-only'
import { cache } from 'react'
import { createServerClient } from '@/lib/supabase/server'
import { decodeSlug } from '@/lib/slug'
import { DEFAULT_SELECT, NEWEST_FIRST, mapRow, orThrow, type NormalizedContent } from './contents'

export interface Tag {
  tag_id: number
  name: string
  slug: string
}

// shortcut: `tags` and `content_tags` are missing from src/types/supabase.ts, hence the `as any`; run `npm run gen:types` and drop the casts.

/**
 * Like orThrow, but a missing table (PGRST205) reads as empty: as of 2026-11-27 the live
 * database has no `tags` / `content_tags` tables, so tagging is off until they are created.
 */
function tagRows<T>(res: { data: T; error: { code?: string } | null }): T | null {
  if (res.error?.code === 'PGRST205') return null
  return orThrow(res)
}

export async function getTagsByContentId(contentId: number): Promise<Tag[]> {
  const supabase = createServerClient()
  const data = tagRows(
    await (supabase as any)
      .from('content_tags')
      .select('tags(tag_id, name, slug)')
      .eq('content_id', contentId)
  ) as { tags: Tag | null }[] | null

  return (data ?? []).map((row) => row.tags).filter(Boolean) as Tag[]
}

export async function getAllTags(): Promise<Tag[]> {
  const supabase = createServerClient()
  const data = tagRows(
    await (supabase as any).from('tags').select('tag_id, name, slug').order('name').limit(200)
  )
  return (data || []) as Tag[]
}

// cache(): generateMetadata, the page and getArticlesByTag all need it; one query per request.
export const getTagBySlug = cache(async (slug: string): Promise<Tag | null> => {
  const supabase = createServerClient()
  const data = tagRows(
    await (supabase as any).from('tags').select('tag_id, name, slug').eq('slug', decodeSlug(slug)).maybeSingle()
  )
  return data as Tag | null
})

export async function getArticlesByTag(slug: string, limit = 50): Promise<NormalizedContent[]> {
  const tag = await getTagBySlug(slug)
  if (!tag) return []

  const supabase = createServerClient()
  const links = tagRows(
    await (supabase as any)
      .from('content_tags')
      .select('content_id')
      .eq('tag_id', tag.tag_id)
      .order('content_id', { ascending: false })
      .limit(limit)
  ) as { content_id: number }[] | null

  if (!links || links.length === 0) return []

  const articles = orThrow(
    await supabase
      .from('contents')
      .select(DEFAULT_SELECT)
      .in('content_id', links.map((l) => l.content_id))
      .order('date', NEWEST_FIRST)
  )

  return (articles || []).map((row) => mapRow(row as unknown as Parameters<typeof mapRow>[0]))
}
