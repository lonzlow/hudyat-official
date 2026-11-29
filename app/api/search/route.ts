import { NextRequest } from 'next/server'
import { searchContents } from '@/data/contents'

// Header search suggestions. Keeps the Supabase client out of the browser bundle.
export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get('q')?.trim() ?? ''
  if (!q) return Response.json([])

  try {
    const results = await searchContents(q, { limit: 5 })
    return Response.json(
      results.map(({ id, title, slug, date, image, typeId }) => ({ id, title, slug, date, image, typeId })),
    )
  } catch {
    return Response.json({ error: 'Search failed' }, { status: 500 })
  }
}
