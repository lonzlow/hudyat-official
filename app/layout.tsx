import type { Metadata } from "next"
import { Inter, Playfair_Display, Geist_Mono } from "next/font/google"
import Image from "next/image"
import { ThemeProvider } from "next-themes"
import { Toaster as Sonner } from "@/components/ui/sonner"
import { TooltipProvider } from "@/components/ui/tooltip"
import { Shell } from "@/components/layout/Shell"
import { SITE_URL, SITE_TITLE, SITE_NAME } from "@/lib/site"
import "./globals.css"

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
})

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
})

// Card metadata only: dates and reading times (data, set in a tabular mono).
const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
})

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: "%s — Hudyat",
  },
  description: "The official student publication of New Era University. News, features, editorials, opinions, literary works, and sports coverage.",
  icons: {
    icon: [
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
    ],
    apple: "/apple-touch-icon.png",
  },
  openGraph: {
    title: "Hudyat — NEU Student Publication",
    description: "The official student publication of New Era University.",
    type: "website",
    locale: "en_PH",
    siteName: SITE_NAME,
    images: [{ url: "/hudyat-wordmark.png", width: 1930, height: 780, alt: "Hudyat" }],
  },
  twitter: { card: "summary_large_image" },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="alternate" type="application/rss+xml" title="Hudyat RSS Feed" href="/rss.xml" />
        {/* Apply the reader's saved article text size before first paint, so the text never jumps.
            Key and values must match src/components/article/TextSizeControl.tsx. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              'try{var s=localStorage.getItem("hudyat:text-size");if(s==="large"||s==="larger")document.documentElement.dataset.textSize=s}catch(e){}',
          }}
        />
        {/* First-visit intro: on the homepage only, once per browser session, mark <html> before first
            paint so the curtain in <body> shows (CSS in globals.css). A tap, key or scroll removes it;
            the timeout cleans it up after the 640ms lift. Shared article links never see it. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              'try{var d=document.documentElement;if(location.pathname==="/"&&!sessionStorage.getItem("hudyat:intro")){sessionStorage.setItem("hudyat:intro","1");d.setAttribute("data-intro","");var ev=["pointerdown","keydown","wheel","touchmove"],end=function(){d.removeAttribute("data-intro");ev.forEach(function(n){removeEventListener(n,end)})};ev.forEach(function(n){addEventListener(n,end,{passive:true})});setTimeout(end,900)}}catch(e){}',
          }}
        />
      </head>
      <body suppressHydrationWarning className={`${inter.variable} ${playfair.variable} ${geistMono.variable} font-sans antialiased`}>
        <div aria-hidden className="intro-curtain">
          {/* Optimized and preloaded like the header logo; the raw PNG is 380 KB. */}
          <Image src="/hudyat-wordmark.png" alt="" width={198} height={80} priority />
          <span className="intro-rule" />
        </div>
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange
        >
          <TooltipProvider>
            <Shell>{children}</Shell>
            <Sonner />
          </TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
