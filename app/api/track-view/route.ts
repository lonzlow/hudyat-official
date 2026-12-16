import { NextRequest } from 'next/server'
import { recordView } from '@/data/views'

const BOT_UA = /bot|crawl|spider|slurp|preview|facebookexternalhit|headless|lighthouse/i

// shortcut: no per-IP rate limit or server-side dedupe yet, so a determined script can still inflate views; add a unique (content_id, visitor hash, day) index in the DB to close it.
export async function POST(req: NextRequest) {
  // Only count views sent from our own pages. Sec-Fetch-Site is set by the browser and survives CloudFront/nginx, unlike Host.
  if (req.headers.get('sec-fetch-site') === 'cross-site') {
    return Response.json({ error: 'Forbidden' }, { status: 403 })
  }
  if (BOT_UA.test(req.headers.get('user-agent') ?? '')) {
    return new Response(null, { status: 204 })
  }

  let contentId: unknown
  try {
    ;({ contentId } = await req.json())
  } catch {
    return Response.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  const id = typeof contentId === 'string' ? Number(contentId) : contentId
  if (typeof id !== 'number' || !Number.isSafeInteger(id) || id <= 0) {
    return Response.json({ error: 'Invalid contentId' }, { status: 400 })
  }

  try {
    await recordView(id)
    return Response.json({ ok: true })
  } catch (error) {
    // A foreign-key failure (unknown article) lands here too.
    console.error('track-view failed:', error)
    return Response.json({ error: 'Failed to track view' }, { status: 500 })
  }
}
