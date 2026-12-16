# Hudyat — New Era University Student Publication

The official digital student publication of New Era University. A modern content management system for publishing news, features, editorials, opinions, literary works, and sports coverage.

## Tech Stack

- **Framework:** [Next.js 16](https://nextjs.org/) (App Router)
- **Language:** [TypeScript](https://www.typescriptlang.org/)
- **Styling:** [Tailwind CSS 3](https://tailwindcss.com/)
- **UI Components:** [shadcn/ui](https://ui.shadcn.com/) (Radix UI primitives)
- **Database:** [Supabase](https://supabase.com/) (PostgreSQL + Auth)
- **Deployment:** Docker + Docker Compose, Nginx (reverse proxy), AWS (EC2, Route 53, CloudFront, IAM, SSM, CloudWatch, SNS, ECR), GitHub Actions CI/CD
- **Fonts:** Inter & Playfair Display (Google Fonts)
- **Theme:** Light/Dark mode via [next-themes](https://github.com/pacocoursey/next-themes)

## Architecture

```mermaid
flowchart LR
    User(["User / Browser"]) -->|"HTTPS"| Route53["Route 53<br/>hudyat.online"]
    Route53 -->|"DNS"| CloudFront["CloudFront<br/>CDN + ACM TLS<br/>caches /_next/static/*"]
    CloudFront -->|"HTTP"| Nginx["Nginx<br/>reverse proxy"]
    Nginx -->|"proxy :3000"| Next["Next.js<br/>Docker container"]
    Next -->|"HTTPS"| Supabase["Supabase<br/>Postgres + Auth + RLS"]

    IAM["IAM Role<br/>least-privilege"] --> SSM["SSM Parameter Store<br/>SecureString secrets"]
    SSM -.->|"fetch-secrets.sh"| Next

    Next --> CW["CloudWatch<br/>metrics + logs"]
    CW --> Alarms["Alarms<br/>CPU / mem / disk"] --> SNS["SNS email"]

    Actions["GitHub Actions<br/>CI/CD"] --> ECR["ECR<br/>Docker images"] -.->|"pull on deploy"| Next
```

### Production flow

1. **DNS** — Route 53 resolves `hudyat.online` to the CloudFront distribution.
2. **CDN + TLS** — CloudFront terminates HTTPS (ACM certificate) and caches static assets at the edge.
3. **Reverse proxy** — EC2 runs Nginx on ports 80/443, proxying to the Next.js container on port 3000.
4. **Data** — Next.js talks to Supabase (Postgres + Auth + Row-Level Security).
5. **Secrets** — an IAM role (least-privilege) reads `SecureString` values from SSM Parameter Store at deploy time via `fetch-secrets.sh`; no plaintext `.env` lives on the instance.
6. **Observability** — the CloudWatch agent ships metrics/logs; alarms on CPU/memory/disk notify via SNS email.
7. **CI/CD** — GitHub Actions runs lint + typecheck, builds a multi-stage Docker image, pushes to ECR, then SSH-deploys to EC2.

## Features

- **Multi-section publication** — News, Features, Editorials, Opinions, Literary, Sports
- **Article pages** — Individual article view with rich content
- **Category browsing** — Browse articles by section
- **Search** — Full-text search across articles
- **Responsive design** — Optimized for mobile, tablet, and desktop
- **Dark mode** — Toggle between light and dark themes
- **Splash screen** — Animated loading experience
- **YouTube integration** — Embedded video content

## Project Structure

```
├── app/                    # Next.js App Router pages
│   ├── about/              # About page
│   ├── article/[slug]/     # Dynamic article pages
│   ├── editorial/          # Editorial section
│   ├── feature/            # Feature stories
│   ├── literary/           # Literary works
│   ├── news/               # News section
│   ├── newsroom/           # Newsroom overview
│   ├── opinion/            # Opinion pieces
│   ├── search/             # Search page
│   └── sports/             # Sports coverage
├── public/                 # Static assets (images, icons)
├── src/
│   ├── components/         # React components
│   │   ├── article/        # Article-specific components
│   │   ├── feedback/       # Loading/splash screen
│   │   ├── home/           # Homepage components
│   │   ├── layout/         # Header, footer, shell
│   │   ├── media/          # Media components
│   │   └── ui/             # shadcn/ui primitives
│   ├── data/               # Static content data
│   ├── hooks/              # Custom React hooks
│   ├── lib/                # Utilities & Supabase client
│   │   └── supabase/       # Supabase client setup
│   └── types/              # TypeScript type definitions
├── .env.local              # Environment variables (not committed)
├── next.config.ts          # Next.js configuration
├── tailwind.config.ts      # Tailwind CSS configuration
└── tsconfig.json           # TypeScript configuration
```

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- A [Supabase](https://supabase.com/) project

### Installation

```bash
git clone <repository-url>
cd hudyat-official
npm install
```

### Environment Variables

Create a `.env.local` file in the root directory:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Production

```bash
npm run build
npm run start
```

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm run gen:types` | Generate Supabase TypeScript types |
