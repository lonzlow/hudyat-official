# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm ci --legacy-peer-deps   # install (CI and Docker use this; plain npm install may fail on peer deps)
npm run dev                 # dev server on :3000 (uses --webpack)
npm run build               # production build (uses --webpack; output is "standalone")
npm run start               # serve the production build
npm run lint                # ESLint (eslint.config.mjs; many rules are warnings, not errors)
npx tsc --noEmit            # typecheck; CI runs this alongside lint
npm run gen:types           # regenerate src/types/supabase.ts (needs the Supabase CLI)
```

npm test                    # one check of the article HTML cleaner (scripts/sanitize-body.test.ts); CI runs it
npm run test:e2e            # reader scenarios in Chrome against the local build (build first); BASE_URL=... tests a deployed site; not in CI
```

Verification is lint + typecheck + test + build.

## Environment

- `.env.local` (local) needs `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`. `src/lib/supabase/server.ts` reads them with `!` assertions, so a missing value fails at runtime, not at build time.
- `NEXT_PUBLIC_*` values are inlined at build time. In Docker they are build args sourced from GitHub secrets, so changing them requires a rebuild.
- Production env vars are set in the Vercel project settings. Do not commit `.env*`.

## Architecture

**Rendering model.** Pages without query parameters (home, the section pages, newsroom, `article/[slug]`, `tag/[slug]`) use ISR with `export const revalidate = 60`, so a CMS publish or edit shows up within a minute. `news`, `search` and `archive` read `searchParams` and keep `export const dynamic = "force-dynamic"`. `npm run build` prerenders the ISR pages and so needs the Supabase env vars. Data functions throw Supabase errors (`orThrow` in `contents.ts`) so `error.tsx` renders instead of an empty page or a fake 404. The exception is the root layout's ticker headlines (`Shell.tsx`): an error there would take down every page, so it falls back to an empty list.

**Data layer (`src/data/`).** All Supabase reads go through these modules, not directly from pages. Each file starts with `import 'server-only'`, so they cannot be imported into client components.
- `contents.ts` holds the article queries. It maps raw Supabase rows to `NormalizedContent` through `mapRow`, which supplies the fallbacks: author `'Hudyat Staff'` and the placeholder image `/images/home.webp` (`PLACEHOLDER_IMAGE` in `src/lib/images.ts`; use `hasRealImage` instead of comparing paths; cards render photos through `CardPhoto`). It also computes `readMinutes` from the body (`src/lib/reading.ts`), which is why `DEFAULT_SELECT` reads `paragraph`. Pages consume the normalized shape, not raw rows.
- Section membership is `type_id`: 1 News, 2 Feature, 3 Editorial, 4 Opinion, 5 Literary, 6 Sports (`TYPE_MAP` in `contents.ts`).
- `views.ts` records views (`article_views` insert). Nothing displays view counts: the Trending list was removed until real numbers exist, and the live database has no `article_views` table yet (inserts are a no-op).
- `tags.ts`, `videos.ts` and `getTagsByContentId` read `tags`, `content_tags` and `videos` tables.

**Supabase clients.** `src/lib/supabase/server.ts` exports `createServerClient()`, a factory that builds a new client per call. Use it in server code. There is no browser client: all reads run on the server. The client uses the anon key and is typed with `Database` from `src/types/supabase.ts`, which is generated, so regenerate it after schema changes instead of editing it by hand.

**View tracking.** `ViewTracker` (client component on article pages) POSTs to `app/api/track-view`, which calls `recordView`. The client dedupes per session via `sessionStorage` (`viewed_<id>`).

**Layout.** `app/layout.tsx` wraps the app in `ThemeProvider` (next-themes, class-based dark mode), `TooltipProvider`, and the `Shell` layout (header, date strip, footer, and `RouteTrail`, which records in-site visits so "Go Back" never leaves the site). Page changes fade in through `app/template.tsx`. Routes live in `app/<section>/`, and most section pages follow the same pattern: a server page calling `src/data` functions, with a `loading.tsx` on the per-request ones (`news`, `search`, `archive`). Don't add a `loading.tsx` at the root or above a page that calls `notFound()`: streaming starts first, so missing pages answer 200 instead of 404.

**Components.** `src/components/ui/` is shadcn/ui (config in `components.json`). Domain components sit beside it in `article/`, `home/`, `layout/`, `media/`, and `feedback/`.

**Images.** `next/image` only loads hosts listed in `next.config.ts` `remotePatterns` (the Supabase storage host and `i.ytimg.com`). A new image host must be added there or it will fail at render.

**Deploy.** Vercel (project `hudyat`, domain `hudyat.online`) deploys pushes to `master` to production and other branches as previews. GitHub Actions `docker-image.yml` runs only the checks: lint, typecheck and test. The `Dockerfile`, `compose.yaml`, `nginx.conf` and `fetch-secrets.sh` are left from the earlier AWS setup and no workflow uses them.
