# RoastFolio

Submit any website and get a brutally honest AI critique of its design, copy, and conversion strategy.

## Features

- AI-generated roast posts with scores, sections, pros/cons
- Gallery scrapers (SaaS Landing Page, Godly Website, Lapa Ninja)
- Bulk URL import
- Admin dashboard with queue management
- Dynamic OG images per roast
- RSS feed (`/api/feed`) and sitemap (`/api/sitemap`)
- JSON-LD structured data
- View tracking
- User auth (better-auth) + separate HMAC-signed admin session
- Payments via Lemon Squeezy
- Transactional email via Postmark + React Email
- Screenshot storage on Cloudflare R2
- Filterable categories with sorting

## Tech Stack

| | |
|---|---|
| Framework | Next.js 16 (App Router) |
| Database | PostgreSQL 18 |
| ORM | Drizzle |
| Auth | better-auth + custom admin cookie |
| Storage | Cloudflare R2 |
| AI | Claude CLI |
| Screenshots | Playwright |
| Email | Postmark + React Email |
| Payments | Lemon Squeezy |
| CSS | Tailwind 4 |
| Deploy | Docker / Coolify |

## Setup

```bash
docker compose up db -d
npm install
cp .env.example .env      # fill in all required values
npm run db:push
npm run dev
```

App runs at http://localhost:3000.

Generate secure secrets once per environment:

```bash
openssl rand -hex 32      # ADMIN_SESSION_SECRET, BETTER_AUTH_SECRET
```

## Environment Variables

All env vars are validated at startup by `src/lib/env.ts`. Missing or malformed
required values throw immediately so misconfiguration can't be papered over.

| Variable | Required | Notes |
|---|---|---|
| `DATABASE_URL` | yes | Postgres connection string |
| `ADMIN_USERNAME` | yes | Admin panel user |
| `ADMIN_PASSWORD` | yes | Admin panel password (min 8 chars) |
| `ADMIN_SESSION_SECRET` | yes | Signs the admin cookie (min 32 chars) |
| `BETTER_AUTH_SECRET` | yes | Signs user sessions (min 32 chars) |
| `BETTER_AUTH_URL` | yes | Canonical app URL for better-auth |
| `NEXT_PUBLIC_APP_URL` | yes | Canonical app URL for metadata/feeds |
| `NODE_ENV` | no | Defaults to `development` |
| `R2_ENDPOINT` | screenshots | Cloudflare R2 endpoint |
| `R2_ACCESS_KEY_ID` | screenshots | |
| `R2_SECRET_ACCESS_KEY` | screenshots | |
| `R2_BUCKET_NAME` | screenshots | |
| `R2_PUBLIC_URL` | screenshots | Public base URL for uploaded images |
| `POSTMARK_API_KEY` | email | |
| `POSTMARK_FROM_EMAIL` | email | |
| `LEMONSQUEEZY_API_KEY` | payments | |
| `LEMONSQUEEZY_WEBHOOK_SECRET` | payments | |
| `LEMONSQUEEZY_STORE_ID` | payments | |
| `LEMONSQUEEZY_CHECKOUT_URL` | payments | Hosted checkout URL wired to the pricing CTA |

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Next.js dev server |
| `npm run build` | Production build (`output: "standalone"`) |
| `npm run start` | Start the built app |
| `npm run lint` | ESLint |
| `npm run test` | Vitest (single run) |
| `npm run test:watch` | Vitest watch mode |
| `npm run db:push` | Drizzle Kit: push schema to database |
| `npm run db:generate` | Drizzle Kit: generate SQL migrations |
| `npm run db:studio` | Drizzle Studio |

Data pipeline:

```bash
npx tsx scripts/seed-gallery.ts saaslandingpage.com   # scrape a gallery
npx tsx scripts/process-queue.ts                     # process pending items
```

## Seeding Content

Go to `/admin/seed`, pick a scraper source, set page count, and hit scrape. URLs get added to the queue.

You can also paste URLs (one per line) at `/admin/new`.

## Processing Pipeline

1. URL added to queue
2. Playwright takes screenshots, uploads to R2
3. Claude CLI analyzes screenshots, generates the roast
4. Zod validates the output
5. Post saved to DB and published

Manage everything from `/admin/queue`.

## Architecture Notes

- **Edge middleware**: `src/middleware.ts` protects `/admin/**`. It requires a
  valid HMAC-signed `admin-session` cookie (signed with `ADMIN_SESSION_SECRET`).
  Server actions and admin API routes independently re-check via
  `requireAdmin()` as defense-in-depth.
- **Env validation**: `src/lib/env.ts` zod-parses `process.env` at first
  access. Missing required secrets fail loudly. During `next build` only, a
  relaxed fallback is used so prerendering doesn't require prod secrets.
- **Data access**: All DB queries go through `src/db/queries/*`. The drizzle
  client in `src/db/index.ts` is lazy so importing it during build doesn't
  connect.
- **Rate limiting**: In-memory per-IP via `src/lib/rate-limit.ts`. Sufficient
  for single-node Coolify deployments; swap for Redis when horizontally scaled.

## Deploying (Hetzner + Coolify)

1. Spin up a Hetzner server (CPX21+, Ubuntu 22.04)
2. Install Coolify: `curl -fsSL https://cdn.coollabs.io/coolify/install.sh | bash`
3. Create a project in Coolify, add Docker Compose resource, connect your repo
4. Set env vars in Coolify dashboard (see table above + `POSTGRES_PASSWORD`)
5. Deploy
6. Point your domain A record to the server IP. Coolify handles SSL via Let's Encrypt.

## Project Layout

```
src/
  actions/         server actions (generate, posts, queue, seed)
  app/
    admin/         dashboard pages (analytics, health, queue, posts, seed)
    api/           auth, feed, sitemap, webhooks
    category/      category pages
    roast/         individual roast pages
    login/         login
    register/      register
    pricing/       pricing
    error.tsx      route error boundary
    loading.tsx    route loading state
  components/
    admin/         admin UI (buttons, forms, nav)
    roast/         roast display
    shared/        header, footer, sort, json-ld
  db/
    schema.ts      drizzle schema (posts/sections/screenshots/queue + better-auth)
    queries/       query helpers
  lib/
    admin-session.ts  HMAC admin cookie helpers
    auth.ts        requireAdmin / validators
    better-auth.ts better-auth config
    env.ts         zod env validation
    lemonsqueezy.ts webhook signature verify
    postmark.ts    welcome / password-reset email
    r2.ts          R2 upload/delete
    rate-limit.ts  in-memory sliding-window limiter
    score-utils.ts score → colour/severity mapping
    utils.ts       cn / slugify / string utils
    scrapers/      gallery scrapers
  middleware.ts    admin route gate
emails/            react email templates
tests/             vitest tests
```

## API Routes

| Route | Method | Auth |
|---|---|---|
| `/api/auth/[...all]` | ALL | better-auth handler |
| `/api/auth/admin-login` | POST | rate-limited |
| `/api/auth/register` | POST | rate-limited |
| `/api/feed` | GET | public |
| `/api/sitemap` | GET | public |
| `/api/webhooks/lemonsqueezy` | POST | HMAC signature |

## License

Source available, non-commercial. See [LICENSE](LICENSE) for details. For commercial use, reach out.
