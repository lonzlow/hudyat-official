import 'server-only'
import { createServerClient } from '@/lib/supabase/server'

/**
 * Records one article view. Nothing on the site displays view counts yet; a "Trending" list was
 * removed on 2026-11-27 until there are real numbers behind it.
 */
export async function recordView(contentId: number) {
  const supabase = createServerClient()
  const { error } = await supabase
    .from('article_views')
    .insert({ content_id: contentId, viewed_at: new Date().toISOString() })
  // As of 2026-11-27 the live database has no article_views table (PGRST205), so views are not
  // recorded. Create the table to start collecting them.
  if (error?.code === 'PGRST205') return
  if (error) throw error
}
