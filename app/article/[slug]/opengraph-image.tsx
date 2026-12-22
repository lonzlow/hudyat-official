import { ImageResponse } from 'next/og'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { getContentBySlug, TYPE_MAP } from '@/data/contents'

// The branded link-preview card shown when a story is shared on Facebook, Messenger or X.
export const alt = 'Hudyat story'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'
export const revalidate = 3600

// Brand colours from app/globals.css (masthead red, Hudyat red, ink, slate, warm border, sun-ray gold).
const MASTHEAD = '#a71b1b'
const RED = '#b81e1e'
const INK = '#1d2129'
const SLATE = '#5d636f'
const BORDER = '#e5e0da'
const GOLD = '#f3c025'

// Static TTFs: Satori can't read woff2 or variable fonts. next.config.ts traces these into the standalone build.
const asset = (path: string) => readFile(join(process.cwd(), path))

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const [article, playfair, inter, logo] = await Promise.all([
    getContentBySlug(slug),
    asset('assets/fonts/PlayfairDisplay-Bold.ttf'),
    asset('assets/fonts/Inter-SemiBold.ttf'),
    asset('public/hudyat-wordmark.png'),
  ])

  const title = article?.title ?? 'Hudyat'
  const section = article ? TYPE_MAP[article.type_id] : null
  const author = article?.author ?? 'Hudyat Staff'
  // Long Filipino headlines get a smaller size so they still fit in four lines.
  const headlineSize = title.length > 90 ? 54 : title.length > 55 ? 66 : 78

  return new ImageResponse(
    (
      <div style={{ display: 'flex', flexDirection: 'column', width: '100%', height: '100%', background: '#ffffff', fontFamily: 'Inter' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            height: 118,
            padding: '0 56px',
            background: MASTHEAD,
          }}
        >
          <div style={{ display: 'flex', background: '#ffffff', borderRadius: 10, padding: '8px 14px' }}>
            {/* eslint-disable-next-line @next/next/no-img-element -- Satori renders plain <img> only */}
            <img src={`data:image/png;base64,${logo.toString('base64')}`} width={198} height={80} alt="" />
          </div>
          <div style={{ display: 'flex', color: '#ffffff', fontSize: 20, letterSpacing: 4, textTransform: 'uppercase' }}>
            NEU Student Publication
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', flex: 1, padding: '44px 56px 40px' }}>
          {section && (
            <div style={{ display: 'flex', color: RED, fontSize: 24, letterSpacing: 5, textTransform: 'uppercase' }}>
              {section}
            </div>
          )}
          <div
            style={{
              display: 'flex',
              marginTop: 14,
              fontFamily: 'Playfair Display',
              fontSize: headlineSize,
              lineHeight: 1.08,
              color: INK,
              maxHeight: headlineSize * 1.08 * 4,
              overflow: 'hidden',
            }}
          >
            {title}
          </div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              marginTop: 'auto',
              paddingTop: 18,
              borderTop: `2px solid ${BORDER}`,
              fontSize: 24,
              color: SLATE,
            }}
          >
            <div style={{ display: 'flex', width: 56, height: 5, background: GOLD, marginRight: 18 }} />
            {`By ${author}`}
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: 'Playfair Display', data: playfair, weight: 700, style: 'normal' },
        { name: 'Inter', data: inter, weight: 600, style: 'normal' },
      ],
    },
  )
}
