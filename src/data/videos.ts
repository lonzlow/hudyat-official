import 'server-only'
import { createServerClient } from '@/lib/supabase/server'
import { extractYouTubeId } from '@/lib/youtube'
import { orThrow } from './contents'

export interface NormalizedVideo {
  id: string
  youtubeId: string | null
  title: string
}

export async function getVideos(limit = 50): Promise<NormalizedVideo[]> {
  const supabase = createServerClient()
  const data = orThrow(
    await supabase
      .from('videos')
      .select('video_id, video_name, video_link')
      .order('video_id', { ascending: false })
      .limit(limit)
  )

  return (data || []).map((v) => ({
    id: v.video_id.toString(),
    youtubeId: extractYouTubeId(v.video_link || ''),
    title: v.video_name || '',
  }))
}
