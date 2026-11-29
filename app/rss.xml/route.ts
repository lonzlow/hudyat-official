import { getAllContents, TYPE_MAP } from '@/data/contents'
import { SITE_URL, SITE_TITLE, SITE_DESC } from '@/lib/site'

export const revalidate = 3600

/** CDATA cannot contain "]]>"; split it across two sections. */
const cdata = (s: string) => `<![CDATA[${s.replaceAll(']]>', ']]]]><![CDATA[>')}]]>`

export async function GET() {
  const articles = await getAllContents(50)

  const items = articles.map((a) => {
    const category = TYPE_MAP[a.type_id] || 'Uncategorized'
    const link = `${SITE_URL}/article/${a.slug}`

    return `
    <item>
      <title>${cdata(a.title)}</title>
      <link>${link}</link>
      <guid isPermaLink="true">${link}</guid>
      <description>${cdata(a.excerpt || a.title)}</description>
      <dc:creator>${cdata(a.author)}</dc:creator>
      <category>${category}</category>${a.date ? `
      <pubDate>${new Date(a.date).toUTCString()}</pubDate>` : ''}
    </item>`
  }).join('\n')

  const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <channel>
    <title>${SITE_TITLE}</title>
    <link>${SITE_URL}</link>
    <description>${SITE_DESC}</description>
    <language>en-ph</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${SITE_URL}/rss.xml" rel="self" type="application/rss+xml"/>
    ${items}
  </channel>
</rss>`

  return new Response(rss, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=3600',
    },
  })
}
