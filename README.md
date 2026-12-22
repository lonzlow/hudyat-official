# Hudyat — New Era University Student Publication

The public website of Hudyat, the official student publication of New Era University: news, features, editorials, opinions, literary works, and sports coverage. Live at [hudyat.online](https://hudyat.online).

Staff write and publish in the Hudyat CMS, a separate app in its own repository. Both use the same Supabase project, and this site only reads the published stories.

## Tech Stack

- **Framework:** [Next.js 16](https://nextjs.org/) (App Router)
- **Language:** [TypeScript](https://www.typescriptlang.org/)
- **Styling:** [Tailwind CSS 3](https://tailwindcss.com/)
- **UI Components:** [shadcn/ui](https://ui.shadcn.com/) (Radix UI primitives)
- **Database:** [Supabase](https://supabase.com/) (PostgreSQL)
- **Hosting:** [Vercel](https://vercel.com/)
- **Checks:** GitHub Actions (lint, typecheck, unit test) and [Playwright](https://playwright.dev/) (run by hand)

## How it runs

```mermaid
flowchart LR
    Reader(["Reader"]) -->|"HTTPS"| Vercel["Vercel<br/>hudyat.online<br/>CDN + Next.js"]
    Vercel -->|"reads stories"| Supabase["Supabase<br/>Postgres"]
    Staff(["Staff"]) --> CMS["Hudyat CMS<br/>(separate app)"]
    CMS -->|"publishes stories"| Supabase
    GitHub["GitHub<br/>push to master"] -->|"deploys"| Vercel
```

- **Deploying:** a push or merge to `master` updates hudyat.online. Every other branch gets its own preview address from Vercel.
- **Checks:** GitHub Actions runs lint, typecheck and the unit test on every pull request and on `master`. It does not deploy.
- **New stories:** most pages, and the Archive's list, are cached and refreshed at most once a minute, so a newly published story shows up about a minute later. News and Search always read the latest stories. The RSS feed and sitemap refresh hourly.
- **Settings:** the Supabase URL and key are environment variables in the Vercel project. They are built into the site, so redeploy after changing one.
- **Domain:** `hudyat.online` uses Namecheap's DNS and points to Vercel. `www.hudyat.online` redirects to it.
- **Errors:** see the `hudyat` project's logs in Vercel.

`Dockerfile`, `compose.yaml`, `nginx.conf`, `fetch-secrets.sh` and `README.Docker.md` are left over from an earlier AWS setup. Nothing uses them now.

## Features

- Six sections, plus an archive that filters by year and a newsroom of YouTube videos
- Search of headlines and summaries, with a quick search on `/` or Ctrl+K
- Saved stories, text size, and light or dark theme, remembered on the reader's device
- Writer pages, related stories, and preview cards for shared links
- RSS feed (`/rss.xml`) and sitemap

## Project Structure

```
├── app/                    # Pages and routes (one folder per address)
│   ├── article/[slug]/     # Story pages and their share-card image
│   ├── author/[slug]/      # Writer pages
│   ├── tag/[slug]/         # Tag pages (inactive: the live database has no tags yet)
│   ├── api/                # Quick search and view tracking
│   └── ...                 # Sections, archive, search, saved, about, RSS, sitemap
├── src/
│   ├── components/         # React components, grouped by where they are used
│   ├── data/               # Every Supabase query
│   ├── hooks/              # Custom React hooks
│   ├── lib/                # Helpers and the Supabase client
│   └── types/              # TypeScript types, including the generated database types
├── e2e/                    # Reader scenarios in Playwright
├── docs/e2e-scenarios.md   # The same scenarios in plain language
└── public/                 # Images and icons
```

[CLAUDE.md](CLAUDE.md) covers the architecture in more detail, [DESIGN.md](DESIGN.md) the visual design, and [PRODUCT.md](PRODUCT.md) the readers and principles.

## Getting Started

You need Node.js 20.9 or newer (GitHub Actions uses 24) and access to the Supabase project.

```bash
git clone https://github.com/lonzlow/hudyat-official.git
cd hudyat-official
npm ci --legacy-peer-deps
```

Create a `.env.local` file in the root folder. Never commit it.

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

Then run `npm run dev` and open [http://localhost:3000](http://localhost:3000).

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start the development server |
| `npm run build` | Build for production (needs the Supabase variables) |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |
| `npx tsc --noEmit` | Check types |
| `npm test` | Test the cleaner that keeps unsafe HTML out of stories |
| `npm run test:e2e` | Run the reader scenarios in Chrome against the local build (build first) |
| `npm run gen:types` | Regenerate the Supabase types (needs the Supabase CLI) |

To run the scenarios against the live site, see [docs/e2e-scenarios.md](docs/e2e-scenarios.md).
