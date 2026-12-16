# Hudyat public site: improvement plan

_Written 2026-11-26 from a read-only audit: two code-discovery passes (backend and frontend), the Impeccable design detector, and screenshots of `/`, `/news` and one article at 390px and 1440px on the local dev server. No code has been changed yet._

## Status (2026-11-27, branch `improve/site-phases`, uncommitted)

Phases 0–9 are implemented and verified with lint, typecheck, a production build, live HTTP checks and screenshots. Still open:

- **Database (needs approval):** the live DB has no `tags`, `content_tags` or `article_views` tables, so tagging and view tracking have never worked. The code treats them as empty. The table migration plus the trending SQL RPC is still to do.
- **Deploy order:** before merging, put the TLS cert and key on EC2 at `/etc/hudyat/nginx-certs/` (compose now mounts it from there), and treat the old committed key as compromised.
- **Deferred:**
  - section pages beyond 50 stories (needs `/section/page/[n]` routes to stay cached);
  - soft 404 on missing articles (status 200 with `noindex`, caused by `loading.tsx`);
  - unused shadcn packages;
  - About page is still a client component, so it has no page metadata;
  - kicker labels above section headings, which are brand copy (ask before removing).

## Primary goal

A New Era University student who taps a Hudyat link on their phone sees the story right away, can read and navigate it with any input method, and the site stays fast, correct and safe as readership and the archive grow.

---

## Phase 0: Sync and documentation discovery (always first)

> **How this serves the primary goal:** every later phase edits files that changed upstream (the CMS HTML article renderer), so working on a stale tree would undo shipped work.

1. `git pull` on `master`. Local `master` is 3 commits behind `origin/master`. The missing commits include `a2169e4` (CMS HTML article bodies and `sanitize-html`), and `src/lib/article-body.ts` exists only upstream. The working tree has uncommitted edits in `README.md`, `app/article/[slug]/BackButton.tsx`, `app/article/[slug]/page.tsx`, `src/components/article/ShareButtons.tsx` and `src/components/layout/Shell.tsx`. Commit or stash them first. `page.tsx` will likely conflict with `a2169e4`.
2. Run `npm ci --legacy-peer-deps` after the pull, since `sanitize-html` is new.
3. **Allowed APIs.** Next.js 16 ships its own docs. Read these before using an API; don't rely on memory:
   - `node_modules/next/dist/docs/01-app/02-guides/caching-without-cache-components.md`: `export const revalidate`, and `React.cache` for request dedupe.
   - `.../03-api-reference/04-functions/generate-metadata.md`: `metadataBase`, `alternates.canonical`, `openGraph.type: 'article'`.
   - `.../03-api-reference/03-file-conventions/01-metadata/sitemap.md`
   - `.../02-guides/json-ld.md`: NewsArticle structured data via a `<script type="application/ld+json">`.
   - `.../03-api-reference/05-config/01-next-config-js/` → `headers.md` and `poweredByHeader.md`.
   - Supabase JS v2: `.rpc()`, `.range()`, and `{ data, error }` on every call.
4. **Anti-patterns:**
   - Do not enable `cacheComponents` or `'use cache'`. That would be a larger migration, see the Not now list.
   - Do not invent Supabase helpers.
   - Do not hand-edit `src/types/supabase.ts`. Run `npm run gen:types`.

**Verify:** `git status` is clean, `src/lib/article-body.ts` exists, and `npx tsc --noEmit` passes.

---

## Phase 1: Security and hygiene (urgent, small)

> **How this serves the primary goal:** a leaked key or exposed private file is a risk to the publication's credibility and its readers before any UX work matters.

- **TLS private key in git.** `nginx-certs/nginx-selfsigned.key` and the cert are tracked and mounted by `compose.yaml:11`.
  - `git rm --cached` both files and add `nginx-certs/` to `.gitignore` and `.dockerignore`.
  - Regenerate the key on the EC2 host.
  - CloudFront fronts the site, so confirm whether nginx TLS is still needed at all.
  - The key stays in history, so treat it as compromised and replace it rather than trying to scrub it.
- **Private files publicly served.** `public/images/AlonzoRamos_RAY_Case_Study.pdf` and a screenshot in `public/images/` are reachable by URL. Move them out of `public/`.
- **Security headers.** Add `headers()` to `next.config.ts` (pattern: `headers.md` from Phase 0) with:
  - `X-Content-Type-Options: nosniff`
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - `X-Frame-Options: SAMEORIGIN`
  - `Permissions-Policy`
  - HSTS, only once HTTPS is confirmed end to end
  
  Also set `poweredByHeader: false`. Skip a strict CSP for now: YouTube embeds and Supabase images need a careful allowlist, and a wrong CSP breaks pages.
- **`.dockerignore`**: add `.claude/`, `nginx-certs/`, `.impeccable/` and `.playwright-mcp/`, so worktrees and keys stay out of the build context.

**Anti-pattern guard:** never `git push --force` to rewrite history on `master` without the user's explicit go-ahead.
**Verify:** `git ls-files nginx-certs public/images` shows no key and no PDF, and `curl -I http://localhost:3000` shows the new headers.

---

## Phase 2: Stop blocking the reader (frontend performance) · `/impeccable optimize`

> **How this serves the primary goal:** today every visit opens on a 3.5 s full-screen splash, and every in-site click adds a 2 s overlay, so the story is the last thing a reader sees.

| Fix | Where | Pattern to copy |
|---|---|---|
| Splash shows on every load for 3 s plus a 500 ms fade. Show it once per session, never on `/article/*`, skip it under `prefers-reduced-motion`, and unmount it after the fade (it currently stays in the a11y tree with `aria-live`). Recommended: remove it entirely. | `src/components/feedback/SplashScreen.tsx:11-14` | sessionStorage dedupe in `src/components/article/ViewTracker.tsx:7-10` |
| Route loader covers the already-rendered page for a fixed 2000 ms. Delete it, and rely on `loading.tsx` files plus Next's built-in pending state. | `src/components/feedback/RouteChangeLoader.tsx:13-25`, `app/layout.tsx` | existing `app/news/loading.tsx` |
| Content is SSR'd as `opacity-0` until JS runs. Make it visible by default and animate only under `motion-safe`. | `src/components/home/FadeInView.tsx:45-47` | `motion-safe:` usage at `FadeInView.tsx:44` |
| The logo is a 509 KB SVG wrapping a base64 raster and loads on every page. Re-export it as a real vector, or as a sized WebP/PNG through `next/image`. **Needs the source art from the user.** | `public/Hudyat-logo.svg`, used in `SiteHeader.tsx:61`, `LoadingFlip.tsx:26`, footer | n/a |
| `unoptimized` serves full-size Supabase originals. Remove it, and add `sizes`. Add `priority` to the article hero, which is the LCP. Drop the duplicate blurred-backdrop image download. | `HeroCarousel.tsx:65`, `FeatureRowCard.tsx:51,58`, `app/article/[slug]/page.tsx:94`, `RelatedArticles.tsx:37`, `archive/page.tsx:59`, `tag/[slug]/page.tsx:64` | `app/news/page.tsx:41`, `app/search/page.tsx:51` |
| 1.97 MB raw `<img>` on About | `app/about/page.tsx:33-37,49` | `next/image` as above |
| Server-render components that need no client JS. The About page is client-only, so it can't export `metadata`. | `Shell.tsx`, `SectionHeading.tsx`, `FeatureRowCard.tsx`, `LatestNews.tsx`, `app/about/page.tsx` | other server components in `src/components/home/` |
| Header search ships supabase-js to every page and queries on an empty focus. Route it through a small server endpoint or `/search`, and don't query until text is entered. | `src/components/layout/TopUtilityBar.tsx:10,60-97` | `app/api/track-view/route.ts` shape |

**Anti-pattern guards:**
- Don't add `will-change` or new animation libraries.
- Don't keep `unoptimized` "to be safe": the Supabase host is already in `next.config.ts` `remotePatterns`.

**Verify:**
- Run `impeccable shot` on `/` and an article at 390px. The headline must be visible in the first capture.
- In `npm run build` output, client JS for `/` should shrink.
- Lighthouse mobile LCP should beat the baseline. Record both numbers.

---

## Phase 3: Data layer correctness and efficiency (backend)

> **How this serves the primary goal:** outages currently show up as fake 404s, and trending will quietly rank wrong past 1,000 views a week. Readers should see the right stories, or an honest error.

1. **Check `error` on every Supabase call.** In `src/data/*.ts`, throw on `error` so `app/error.tsx` renders. Call sites:
   - `contents.ts:69,81,93,108`
   - `views.ts:10` and the trending query
   - `tags.ts:13-49`
   - `videos.ts:13`
   
   Keep "not found" (no row) as `null`, distinct from a failed request.
2. **Request dedupe.** Wrap `getContentBySlug` and `getTagBySlug` in `React.cache` (doc: `caching-without-cache-components.md`). Today each runs twice per article or tag request: once in `generateMetadata` and once in the page. In `tags.ts:49-68`, pass the tag id through instead of re-querying by slug.
3. **Trending in SQL.** `views.ts:17-29` downloads every view row for 7 days and counts them in JS. PostgREST caps responses at 1,000 rows, so counts are silently wrong past that. Replace this with a Postgres function `trending_articles(days int, lim int)` that does `GROUP BY content_id ORDER BY count DESC LIMIT lim`, called via `.rpc()`. Add an index on `article_views(viewed_at)`.
   - ⚠️ **This is a live-database migration.** Write it as a migration in the CMS repo next to the existing ones, test it locally, and apply it to the hosted project only with the user's explicit approval, after a backup (same process as the 2026-11-25 rollout).
4. **Harden `/api/track-view`** (`route.ts:6-12`, `views.ts:7`):
   - require `Number.isInteger(contentId) && contentId > 0`;
   - ignore obvious bots by User-Agent;
   - reject cross-origin `Origin`;
   - set `proxy_set_header X-Forwarded-For` in `nginx.conf:52-57`, so a per-IP limit becomes possible later.
   
   Server-side dedupe (one view per IP-hash per article per day) can go into the same migration as step 3 as a unique index, if the user approves.
5. **Bound every query.**
   - `getArchiveYears` (`contents.ts:161-165`) and `getArticlesByYear` (`:188-193`) need a SQL `distinct`/RPC or a paged range.
   - `getVideos` and `getAllTags` need a column list and a limit.
   - Drop `count: 'exact'` where the count is unused (`contents.ts:62`, homepage grids at `:199-205`).
6. **Search input.**
   - Escape `%`, `_` and `\` before `ilike` (`contents.ts:66,111`).
   - Cap the query at 100 characters (`app/search/page.tsx:28`).
   - Validate `page` with a positive integer fallback (`app/news/page.tsx:17`).
   - `encodeURIComponent(q)` in pagination links (`app/news/page.tsx:58`).
7. **Remove the duplicated mappers.** `views.ts:52-60,75-83` and `tags.ts:76-84` re-implement `mapRow` from `contents.ts:25-37`. Export and reuse it. Run `npm run gen:types` so `tags` and `content_tags` are typed, then delete the `(supabase as any)` casts.

**Anti-pattern guards:**
- Don't build filter strings with `.or()` from user input.
- Don't apply any SQL to the hosted project without the user's say-so.

**Verify:** `npx tsc --noEmit`. Temporarily point the Supabase URL at a bad host: pages should show `error.tsx`, not 404s. Trending output should match a manual SQL count.

---

## Phase 4: Caching instead of force-dynamic

> **How this serves the primary goal:** every request currently does fresh Supabase round-trips. Cached pages load faster on phone data and survive traffic spikes after a viral post.

- Replace `export const dynamic = "force-dynamic"` with `export const revalidate = 60` on pages without `searchParams`: `app/page.tsx`, `editorial`, `feature`, `literary`, `opinion`, `sports`, `newsroom`, `article/[slug]`, `tag/[slug]`.
- Keep `search`, `news` and `archive` dynamic.
- Add `revalidate = 3600` to `rss.xml` and `sitemap.ts`.
- Optional follow-up: the CMS calls a `revalidatePath` webhook on publish, for instant updates.
- **Update CLAUDE.md's "Rendering model" paragraph** in the same change.
- **Risk:** a newly published or edited article can be up to 60 s stale. Confirm this is acceptable to the editors before shipping.

**Anti-pattern guard:** don't cache pages that read `searchParams` or cookies. `ViewTracker` is client-side, so it is unaffected.
**Verify:** `npm run build` route table shows `○`/ISR for those routes. Publishing a test article in the CMS shows it on `/` within 60 s.

---

## Phase 5: SEO and sharing

> **How this serves the primary goal:** students mostly arrive via shared links and search, so links need correct previews and search engines need to know the articles exist.

- `metadataBase` plus a default OG image in `app/layout.tsx:23-40`. Without `metadataBase`, today's article OG image URLs are relative and many platforms drop them.
- Article `generateMetadata` (`article/[slug]/page.tsx:21-35`) needs:
  - `alternates.canonical`
  - `openGraph.type: 'article'`, `publishedTime`, `authors`, `section`
  - `twitter.card: 'summary_large_image'`
- NewsArticle JSON-LD on the article page (doc: `json-ld.md`). Escape `<` in the JSON.
- `sitemap.ts:5-20` should list every published article (slug plus real `updated_at`), the tag pages and `/archive`. Use `generateSitemaps` only if there are more than 50k URLs.
- RSS (`rss.xml/route.ts`):
  - escape `]]>` in CDATA;
  - use `<dc:creator>` for the author name;
  - skip or keep a stable date for undated items instead of `new Date()`.

**Verify:** view source on an article (canonical, OG and JSON-LD present, absolute URLs). Validate with the Rich Results Test and an OG preview tool after deploy.

---

## Phase 6: Accessibility and mobile ergonomics · `/impeccable harden` + `/impeccable adapt`

> **How this serves the primary goal:** "any input method on a phone" means keyboard, screen reader and thumb users can all reach the story and move between stories.

- **One `h1` per page.** Missing on home (hero titles are `h2` at `HeroCarousel.tsx:79`), sports (`app/sports/page.tsx:12-18` has no heading at all), About (`:68`) and `not-found.tsx`.
- **Skip link** to `<main id="main">` in `Shell.tsx:23`. There are 10 nav links and sticky chrome before it.
- **HeroCarousel** (`src/components/home/HeroCarousel.tsx`):
  - `aria-label` on prev/next (`:101-112`) and dots (`:116-120`), plus `aria-current` on dots;
  - a visible pause/play button (WCAG 2.2.2): hover-pause at `:42-43` is mouse-only;
  - pause on focus-within, and no autoplay under reduced motion (`:27-35`);
  - `inert` on hidden slides (`:53-54`), so invisible links leave the tab order.
- **Labels.**
  - theme toggle: `aria-label` (`TopUtilityBar.tsx:220-235`);
  - search input: a real `<label>` (`:132-140`);
  - search suggestions: anchors or buttons with listbox/combobox semantics, not `<li onClick>` (`:158-167`).
- **Fix broken `aria-labelledby`.** `LatestNews.tsx:17` and `Newsroom.tsx:26,34` point to ids that don't exist. Let `SectionHeading.tsx:20` accept an `id`.
- **Duplicate alt text.** Set `alt=""` on the blurred backdrop (`FeatureRowCard.tsx:48`) and on card images that sit inside a link already carrying the title.
- **Focus styles.** Apply the existing `.focus-ring` (`globals.css:132-136`) to nav, card, footer, pagination and tag links. Add `aria-current="page"` to the active nav item and the current pagination page.
- **Sticky chrome on mobile.** `SiteHeader.tsx:53` uses `top-[50px]`, but the utility bar is about 77px tall on phones (`TopUtilityBar.tsx:111`), so roughly 150px stays pinned. Collapse search into an icon on mobile, or make only one bar sticky.
- **Touch targets of at least 44px:**
  - carousel dots (`HeroCarousel.tsx:119`, currently 6px)
  - theme toggle (`TopUtilityBar.tsx:223`)
  - footer socials (`SiteFooter.tsx:60-81`)
  - pagination (`news/page.tsx:59`)
  - BackButton (`BackButton.tsx:16`)
  - tag pills (`TagBadges.tsx:21`)
- **Dark-mode contrast.** The small red text at `--primary 0 70% 55%` (`globals.css:80`) is about 4.0:1. The footer hover `hover:text-accent` on red (`SiteFooter.tsx:45`) is nearly invisible.
- **Long Filipino headlines.** Add `break-words`/`hyphens-auto` on the article `h1` (`article/[slug]/page.tsx:125`). Drop `text-justify` on About (`about/page.tsx:80,99,143,179`).

**Pattern to copy:** `src/components/media/YouTubeFacade.tsx:55-143` (labelled button, focus handoff, focus-visible ring), and `ui/button.tsx` sizing.
**Verify:** keyboard-only pass through home, article and search. Axe or Lighthouse a11y on those three pages. `impeccable shot` at 320px and 390px in both themes.

---

## Phase 7: Design and reading experience · `/impeccable critique` → `/impeccable distill` + `/impeccable layout` + `/impeccable polish`

> **How this serves the primary goal:** once the page is fast and reachable, it should read like Hudyat's broadsheet (DESIGN.md, "The Newsroom Broadsheet") and lead the reader to the next story.

Screenshot evidence (390px and 1440px, local dev, 2026-11-26):

1. **Placeholder art dominates the page.** Most cards in Feature, Editorial, Opinion and Literary render the full-colour Hudyat logo on a red gradient (`/images/hudyatplaceholder.webp` from `contents.ts:35`). The home page reads as a wall of logos, and it breaks the Paper and One Voice rules. Replace it with a typographic no-image card: section kicker, headline and dek on paper, with a hairline border. Make `image` nullable in `mapRow` so the existing `!item.image` checks (`LatestNews.tsx:11`, `CategorySections.tsx:27,66`) finally work.
2. **Red overload.** Every card has a solid red "Read" button that duplicates the title link: 17+ on home and up to 50 on section pages (`FeatureRowCard.tsx:84-89`). Remove them and make the whole card the link (DESIGN.md, One Voice Rule).
3. **Same three stories twice above the fold.** The hero (`app/page.tsx:20`) and Latest News (`LatestNews.tsx:10`) both use `latestNews.slice(0,3)`. Offset Latest News by the hero count.
4. **Hero.**
   - A hard-coded "News" badge sits on every slide (`HeroCarousel.tsx:76-78`). Use the real section.
   - The gold fallback gradient (`:70`) breaks the gold-only-in-logo rule.
   - The dark overlay over a logo watermark makes slides without photos look broken.
5. **Card drift.** `FeatureRowCard.tsx:32` uses `rounded-2xl shadow-sm` at rest; the rule is `rounded-lg`, flat, hairline. The `bg-black` letterbox (`:45`) shows in light mode. The search dropdown uses `shadow-2xl` (`TopUtilityBar.tsx:144`); the rule is `shadow-lg`.
6. **Article page.**
   - Show a read-time estimate and a formatted date (the raw date is at `:149`).
   - Make the section chip a link (`:136-140`).
   - Add a compact share row near the top as well as at the end (`ShareButtons` already supports native share).
7. **Pagination** on Feature, Editorial, Opinion, Literary, Sports, tag and archive pages, using the existing `getContentsByType` range pattern (`contents.ts:51-77`). Today these are hard-capped at 50. The `/news` pager also needs prev/next and wrapping (`news/page.tsx:55-63`).
8. **Empty and edge states.**
   - Section and newsroom pages need empty states. Newsroom shows an endless pulse skeleton when there are no videos (`Newsroom.tsx:24-30`).
   - `/search` needs an input on the page, and a no-results state with ways forward (section links, trending).
   - The 404 search input is dead (`not-found.tsx:22-28`). Make it a GET form to `/search`.
   - Reuse the built but unused `src/components/feedback/DataStates.tsx`.
9. **Newsroom double-click.** A playlist click re-keys the item, so it remounts as a poster (`Newsroom.tsx:62-66`). Keep a stable `key` and autoplay the promoted video.
10. **Small correctness items.**
    - `DateStrip.tsx:47` labels "PhST" but uses the device timezone. Format with `timeZone: 'Asia/Manila'`.
    - Fix the stale "Orange/Brown" comment in `globals.css:5-11`.

**Anti-pattern guards:**
- Keep Inter and Playfair Display. The detector flags Inter as overused, but DESIGN.md pins it, and the brief wins.
- No new accent colours, and no shadows at rest.
- Check every changed headline in Filipino and English at 320px.

**Verify:** `impeccable detect --json --changed`, then `impeccable shot` of `/`, a section, an article, `/search?q=zzz` and `/404` at 390px and 1440px in both themes. Compare against this audit's screenshots.

---

## Phase 8: Cleanup

> **How this serves the primary goal:** less dead code and fewer deps means faster installs and builds, and fewer places for the next change to break.

- Remove one of the two toasters: `Toaster` and `Sonner` are both mounted in `app/layout.tsx:64-65`, and `use-toast.ts` exists in both `src/hooks` and `src/components/ui`.
- Delete unused components: `RichContent.tsx`, `NEUSeal.tsx`, and `DataStates.tsx` if Phase 7 didn't adopt it.
- Delete unused shadcn `ui/*` files and their deps. Per the audit, the app imports only button, input, sheet, skeleton, sonner, toast, toaster and tooltip. Candidates: recharts, embla-carousel-react, react-day-picker, cmdk, vaul, input-otp, react-resizable-panels, react-hook-form, @hookform/resolvers, zod, and the unused `@radix-ui/*`. **Grep each one before removing it.**
- `@types/node` ^20 → ^24 to match the Node 24 runtime.

**Verify:** `npm ci --legacy-peer-deps && npm run lint && npx tsc --noEmit && npm run build`.

---

## Phase 9: Verification

> **How this serves the primary goal:** this proves a phone reader actually gets the faster, accessible, correct site, rather than assuming it.

1. `npm run lint`, `npx tsc --noEmit` and `npm run build` all pass. CI runs lint and typecheck only; consider adding `next build` to the checks job in `.github/workflows/docker-image.yml`.
2. Run grep guards. Each should return nothing:
   - `rg "force-dynamic" app/(page|feature|editorial|opinion|literary|sports|newsroom)`
   - `rg "unoptimized" app src`
   - `rg "setTimeout\(.*3000" src/components/feedback`
   - `rg "\{ data \} = await" src/data`
   - `git ls-files nginx-certs`
3. Run `impeccable audit` again and record the score against this baseline. Run the keyboard and screen-reader pass from Phase 6.
4. Run Lighthouse mobile on `/` and one article. Record LCP, CLS and TBT before and after.
5. After the deploy to `master`, smoke-test production: home, an article opened from a shared link, search, the RSS feed, the sitemap and OG previews.

---

## Not now

- Postgres full-text search (title-only `ilike` is fine at current scale).
- Next 16 Cache Components / `'use cache'` migration.
- Tailwind 4 upgrade.
- AWS OIDC in place of static keys.
- A strict CSP.
- Reading-progress bar.
- Email or newsletter.
- Any CMS-side changes.
- A font change.
