# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary readers are New Era University students, mostly reading on their phones: between classes, or after opening a link shared on social media.

Secondary users are Hudyat's own staff (writers and editors), who publish through the Hudyat CMS, a separate app in its own repository that shares this site's Supabase project.

## Product Purpose

Hudyat is the official student publication of New Era University. Student journalists and editors run it. It publishes campus news, features, editorials, opinions, literary works and sports coverage. Success means students read Hudyat for campus stories they can't get from official university channels.

## Positioning

Hudyat is an independent student voice: editorially independent journalism, written and edited by students, including critical coverage. The university's official pages are institutional communication, and the publication's social posts are distribution. Hudyat is where the reporting and the opinion actually live.

## Operating Context

- Readers arrive mostly through shared article links, so the article page is the most common entry point, more than the homepage.
- Six sections, each mapped to a `type_id`: News (1), Feature (2), Editorial (3), Opinion (4), Literary (5), Sports (6).
- Readers can also use tag pages, search, the archive, an RSS feed (`/rss.xml`), and the Newsroom (YouTube videos). There is no trending or most-read list: no real readership numbers exist yet, and the site shouldn't imply any.
- Staff write, review, publish and unpublish articles in the CMS, and manage tags, authors, videos and staff there.

## Capabilities and Constraints

- Next.js 16 App Router, Supabase (Postgres, RLS), Tailwind 3 and shadcn/ui. Hosted on Vercel at `hudyat.online`.
- Most pages are cached and refreshed at most once a minute, so a published story takes about a minute to appear. News, Search and Archive are rendered per request.
- Light and dark themes (next-themes, class-based).
- Articles without an author or cover image fall back to "Hudyat Staff" and `/images/home.webp` (the NEU campus with the Hudyat mark).

## Brand Commitments

- **Name:** Hudyat.
- **Logo:** keep `public/Hudyat-logo.svg` and `public/hudyat-logo.png` as they are.
- **Color:** keep the gold accent (`--hudyat-gold`) as part of the identity.
- **Language:** content and UI are Filipino/English bilingual. Design must handle Filipino text, which runs longer and has different word lengths than English.

## Evidence on Hand

- Real article content, authors and videos live in Supabase.
- Staff group photo: `public/images/hudyat_staff.png`.
- Mission and vision copy is on `app/about/page.tsx`.
- No reader testimonials, readership numbers or awards have been provided. Do not invent them.

## Product Principles

1. **Journalism first.** The reporting is the product. The interface serves reading, never competes with it.
2. **Phone-first reading.** Design and judge every surface at phone width first.
3. **Independence is visible.** Editorial and opinion pieces are clearly labeled, and bylines are prominent. Never make the site look like an official university announcement.
4. **The article is the front door.** Most visits start on an article, so every article page has to lead readers to more Hudyat work.
5. **Both languages are first-class.** Filipino and English get equal typographic care.
