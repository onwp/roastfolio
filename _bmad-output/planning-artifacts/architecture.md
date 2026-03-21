---
stepsCompleted: [1, 2, 3, 4, 5, 6, 7, 8]
inputDocuments:
  - prd.md
  - ux-design-specification.md
workflowType: 'architecture'
project_name: 'roastfolio'
user_name: 'Admin'
date: '2026-03-18'
---

# Architecture Decision Document - RoastFolio

_Comprehensive architecture decisions for roastfol.io — an AI-powered design critique platform._

## Project Context

### System Overview

RoastFolio is a content platform with two distinct surfaces:
1. **Public website**: SSG/ISR gallery of design roast posts (read-heavy, SEO-critical)
2. **Admin dashboard**: Content generation, review, publishing, queue management (write-heavy, authenticated)

Plus a background **content generation pipeline** that orchestrates screenshot capture, AI analysis, and structured content production.

### Key Architectural Drivers

- **Solo developer** — simplicity over sophistication. No microservices.
- **Self-hosted** (Hetzner + Coolify) — no serverless, no edge functions. Traditional Docker deployment.
- **Content at scale** — 10,000+ posts with 150K+ images. Must query and serve efficiently.
- **AI pipeline** — Claude Code CLI as subprocess, not API. Async, queue-driven.
- **Cost-conscious** — Cloudflare R2 (zero egress), Hetzner VPS, no SaaS markup.

### Constraints

- No Vercel deployment — Hetzner VPS with Coolify (Docker Compose)
- No serverless functions — Next.js standalone mode in Docker container
- PostgreSQL 18 Alpine in Docker — not managed DB
- Claude Code CLI requires the admin's local machine or a server with CLI installed
- Screenshots require headless browser (Playwright) — needs Chromium in Docker

---

## Technology Stack Decisions

### ADR-001: Framework — Next.js 16 (App Router)

**Decision**: Next.js 16 with App Router, standalone output mode.

**Rationale**:
- SSG/ISR for public pages = fast, cacheable, SEO-friendly
- SSR for admin dashboard = dynamic, authenticated
- Server Actions for mutations = no separate API layer needed
- Standalone output mode = Docker-friendly single binary
- App Router = modern patterns (Server Components, streaming)

**Implications**:
- All request APIs are async (`await cookies()`, `await headers()`, `await params`)
- `proxy.ts` instead of `middleware.ts` (Next.js 16 rename)
- Turbopack as default bundler for dev

---

### ADR-002: Database — PostgreSQL 18 Alpine + Drizzle ORM

**Decision**: PostgreSQL 18 Alpine in Docker with Drizzle ORM.

**Rationale**:
- PostgreSQL: mature, full-text search built-in, JSON columns for flexible schema
- Alpine image: minimal footprint in Docker
- Drizzle ORM: TypeScript-first, SQL-like API, schema as code, zero-overhead

**Schema Design**:

```sql
-- Core content tables
posts (
  id UUID PK DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  site_name TEXT NOT NULL,
  site_url TEXT NOT NULL,
  site_favicon_url TEXT,
  score INTEGER NOT NULL CHECK (score >= 0 AND score <= 100),
  severity TEXT NOT NULL, -- 'barely-singed' | 'mild-burn' | 'medium-roast' | 'heavy-roast' | 'absolute-inferno'
  site_type TEXT NOT NULL, -- 'saas' | 'ecommerce' | 'portfolio' | 'agency' | 'blog' | 'landing-page'
  overall_summary TEXT NOT NULL,
  pros JSONB NOT NULL DEFAULT '[]',
  cons JSONB NOT NULL DEFAULT '[]',
  suggestions JSONB NOT NULL DEFAULT '[]',
  color_palette JSONB, -- extracted colors
  typography_info JSONB, -- detected fonts
  status TEXT NOT NULL DEFAULT 'draft', -- 'draft' | 'published' | 'failed'
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  view_count INTEGER NOT NULL DEFAULT 0,
  generation_meta JSONB -- CLI output metadata, model used, etc.
)

-- Section-level analysis
sections (
  id UUID PK DEFAULT gen_random_uuid(),
  post_id UUID FK REFERENCES posts(id) ON DELETE CASCADE,
  name TEXT NOT NULL, -- 'hero' | 'navigation' | 'cta' | 'typography' | 'color-palette' | 'footer' | 'mobile'
  display_order INTEGER NOT NULL,
  score INTEGER CHECK (score >= 0 AND score <= 100),
  content TEXT NOT NULL, -- critique prose
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
)

-- Screenshots linked to posts and sections
screenshots (
  id UUID PK DEFAULT gen_random_uuid(),
  post_id UUID FK REFERENCES posts(id) ON DELETE CASCADE,
  section_id UUID FK REFERENCES sections(id) ON DELETE SET NULL, -- NULL = full-page
  viewport TEXT NOT NULL, -- 'desktop' | 'mobile'
  r2_url TEXT NOT NULL,
  r2_key TEXT NOT NULL,
  width INTEGER NOT NULL,
  height INTEGER NOT NULL,
  alt_text TEXT,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
)

-- Categories (many-to-many via post.site_type for now, dedicated table for future)
categories (
  id UUID PK DEFAULT gen_random_uuid(),
  name TEXT UNIQUE NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  post_count INTEGER NOT NULL DEFAULT 0
)

-- Content generation queue
queue (
  id UUID PK DEFAULT gen_random_uuid(),
  site_url TEXT NOT NULL,
  site_name TEXT,
  category TEXT,
  status TEXT NOT NULL DEFAULT 'pending', -- 'pending' | 'screenshotting' | 'analyzing' | 'generating' | 'complete' | 'failed'
  error_message TEXT,
  post_id UUID FK REFERENCES posts(id) ON DELETE SET NULL, -- linked after generation
  priority INTEGER NOT NULL DEFAULT 0,
  retry_count INTEGER NOT NULL DEFAULT 0,
  source TEXT, -- 'manual' | 'bulk' | 'seed-saaslandingpage' | 'seed-landingfolio' | 'seed-lapaninja'
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
)

-- User accounts (for SaaS subscriptions)
users (
  id UUID PK DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  name TEXT,
  subscription_status TEXT DEFAULT 'free', -- 'free' | 'pro' | 'cancelled'
  lemon_squeezy_customer_id TEXT,
  lemon_squeezy_subscription_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
)

-- Indexes
CREATE INDEX idx_posts_slug ON posts(slug);
CREATE INDEX idx_posts_status ON posts(status);
CREATE INDEX idx_posts_site_type ON posts(site_type);
CREATE INDEX idx_posts_score ON posts(score);
CREATE INDEX idx_posts_published_at ON posts(published_at DESC);
CREATE INDEX idx_posts_status_published ON posts(status, published_at DESC);
CREATE INDEX idx_sections_post_id ON sections(post_id);
CREATE INDEX idx_screenshots_post_id ON screenshots(post_id);
CREATE INDEX idx_screenshots_section_id ON screenshots(section_id);
CREATE INDEX idx_queue_status ON queue(status);
CREATE INDEX idx_queue_priority ON queue(priority DESC, created_at ASC);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_posts_fulltext ON posts USING gin(to_tsvector('english', site_name || ' ' || site_url || ' ' || overall_summary));
```

---

### ADR-003: Authentication — better-auth + .env Admin

**Decision**: Dual auth strategy.

**Admin auth**: .env-based credentials (`ADMIN_USERNAME`, `ADMIN_PASSWORD`). Session cookie via better-auth with admin role flag. No users table needed for admin.

**User auth**: better-auth with email/password. PostgreSQL session storage. Users table for subscription management.

**Session management**: Cookie-based (httpOnly, secure, sameSite=lax). 7-day expiry, refresh on activity.

**Route protection**: `proxy.ts` checks session for `/admin/*` routes. Redirects to `/login` if unauthenticated.

---

### ADR-004: Image Storage — Cloudflare R2

**Decision**: Cloudflare R2 for all screenshot storage.

**Rationale**:
- S3-compatible API (use `@aws-sdk/client-s3`)
- Zero egress fees — critical for image-heavy site
- 99.999999999% durability
- Public bucket with custom domain possible (`screenshots.roastfol.io`)

**Upload flow**:
1. Playwright captures screenshot → saves to local temp directory
2. Upload to R2 via S3 SDK with key: `screenshots/{post_id}/{section}_{viewport}.webp`
3. Store R2 public URL in `screenshots` table
4. Delete local temp file

**Fallback**: If R2 upload fails, keep local copy. Background job retries upload. Post marked "pending-images" until uploads complete.

---

### ADR-005: Content Generation — Claude Code CLI Pipeline

**Decision**: Claude Code CLI invoked as a child process from a Node.js script.

**Architecture**:

```
Admin Dashboard → Queue Item → Generation Worker → Claude Code CLI
                                    ↓
                              Playwright (screenshots)
                                    ↓
                              R2 Upload (images)
                                    ↓
                              CLI Invoke (analysis + content)
                                    ↓
                              JSON Validation
                                    ↓
                              PostgreSQL Insert
                                    ↓
                              ISR Revalidation
```

**Generation Worker**: A Node.js script (`scripts/generate-roast.ts`) that:
1. Picks next `pending` item from queue (ordered by priority, then created_at)
2. Updates status to `screenshotting`
3. Launches Playwright → captures full-page + section screenshots (desktop + mobile)
4. Uploads screenshots to R2
5. Updates status to `analyzing`
6. Constructs prompt with screenshot URLs + site metadata
7. Invokes Claude Code CLI with `--output-format json` and structured schema
8. Updates status to `generating`
9. Validates JSON output against Zod schema
10. Inserts post + sections + screenshot records into PostgreSQL
11. Updates status to `complete`, links `post_id` to queue item
12. Triggers ISR revalidation for gallery pages

**Concurrency**: Max 1 concurrent generation (configurable). Sequential queue processing.

**Error handling**: On failure at any step → update status to `failed` with error message. Increment `retry_count`. Admin can retry from dashboard.

**Structured output schema** (Zod):

```typescript
const RoastOutputSchema = z.object({
  siteName: z.string(),
  score: z.number().min(0).max(100),
  severity: z.enum(['barely-singed', 'mild-burn', 'medium-roast', 'heavy-roast', 'absolute-inferno']),
  siteType: z.enum(['saas', 'ecommerce', 'portfolio', 'agency', 'blog', 'landing-page']),
  overallSummary: z.string(),
  sections: z.array(z.object({
    name: z.string(),
    score: z.number().min(0).max(100),
    content: z.string(),
  })),
  pros: z.array(z.string()),
  cons: z.array(z.string()),
  suggestions: z.array(z.string()),
  colorPalette: z.array(z.string()).optional(),
  typographyInfo: z.object({
    primaryFont: z.string().optional(),
    secondaryFont: z.string().optional(),
    notes: z.string().optional(),
  }).optional(),
});
```

---

### ADR-006: Payments — Lemon Squeezy

**Decision**: Lemon Squeezy as Merchant of Record.

**Rationale**: Handles global sales tax/VAT automatically. Solo developer doesn't need to manage tax compliance.

**Integration**:
- Checkout: Lemon Squeezy overlay or redirect from pricing page
- Webhooks: `/api/webhooks/lemonsqueezy` Route Handler
- Events: `subscription_created`, `subscription_updated`, `subscription_cancelled`, `subscription_payment_failed`
- Webhook signature verification via `@lemonsqueezy/wedges` or raw HMAC

**Subscription tiers**:
- Free: browse gallery, read roasts, RSS
- Pro: detailed reports, priority "Roast My Site" requests, newsletter

---

### ADR-007: Email — Resend + React Email

**Decision**: Resend for transactional email delivery, React Email for templates.

**Templates**:
- Welcome email (registration confirmation)
- Password reset
- Subscription confirmation
- Weekly newsletter digest (Phase 2)

**Integration**: Resend SDK in Server Actions / Route Handlers. React Email components in `emails/` directory.

---

### ADR-008: Screenshot Capture — Playwright

**Decision**: Playwright for headless browser screenshots.

**Configuration**:
- Chromium browser (bundled with Playwright)
- Desktop viewport: 1440x900
- Mobile viewport: 375x812 (iPhone dimensions)
- Full-page screenshots + viewport-only screenshots per section
- WebP format for storage efficiency
- Timeout: 30 seconds per page load
- User agent: standard Chrome UA (avoid bot detection)

**Section detection**: The Claude Code CLI prompt instructs the AI to identify page sections (hero, nav, CTA, etc.) by analyzing the full-page screenshot. Section-specific screenshots are captured by scrolling to approximate viewport positions.

**Docker considerations**: Playwright Docker image includes Chromium. Add to Docker Compose as part of the app service or as a sidecar.

---

### ADR-009: Deployment — Docker Compose + Coolify

**Decision**: Docker Compose on Hetzner VPS, managed via Coolify.

**Services**:

```yaml
services:
  app:
    build: .
    ports: ["3000:3000"]
    environment:
      DATABASE_URL: postgresql://...
      R2_ENDPOINT: ...
      R2_ACCESS_KEY_ID: ...
      R2_SECRET_ACCESS_KEY: ...
      R2_BUCKET_NAME: ...
      ADMIN_USERNAME: ...
      ADMIN_PASSWORD: ...
      BETTER_AUTH_SECRET: ...
      LEMONSQUEEZY_API_KEY: ...
      LEMONSQUEEZY_WEBHOOK_SECRET: ...
      RESEND_API_KEY: ...
    depends_on: [db]
    restart: unless-stopped

  db:
    image: postgres:18-alpine
    volumes: ["pgdata:/var/lib/postgresql/data"]
    environment:
      POSTGRES_DB: roastfolio
      POSTGRES_USER: roastfolio
      POSTGRES_PASSWORD: ${DB_PASSWORD}
    restart: unless-stopped

volumes:
  pgdata:
```

**Next.js standalone build**:
```dockerfile
FROM node:22-alpine AS base
# ... multi-stage build
# Final stage uses standalone output
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/public ./public
# Include Playwright browsers
RUN npx playwright install --with-deps chromium
CMD ["node", "server.js"]
```

**Backup**: Daily `pg_dump` via cron to R2 or local volume. Coolify provides container health checks and auto-restart.

---

## Implementation Patterns

### Data Access Layer

- **ORM**: Drizzle ORM with PostgreSQL driver (`drizzle-orm` + `postgres` package)
- **Schema**: `src/db/schema.ts` — all table definitions
- **Queries**: `src/db/queries/` — organized by domain (posts, queue, users, screenshots)
- **Migrations**: `drizzle-kit` for schema migrations. `src/db/migrations/` directory.
- **Connection**: Single connection pool via `src/db/index.ts`. Connection string from `DATABASE_URL`.

### API Patterns

- **Mutations**: Server Actions (`'use server'`) for all admin CRUD operations
- **Public data**: Direct database queries in Server Components (no API layer for reads)
- **External webhooks**: Route Handlers (`app/api/webhooks/*/route.ts`) for Lemon Squeezy
- **RSS/Sitemap**: Route Handlers for XML generation
- **OG Images**: Route Handler with Satori for dynamic image generation

### Error Handling

- **Server Actions**: Return `{ success: boolean, error?: string, data?: T }` — never throw
- **Generation pipeline**: Try/catch at each step. Log error, update queue status, continue to next item
- **UI errors**: Error boundaries per route segment. Fallback UI with retry option
- **External service failures**: Retry with exponential backoff (R2, Resend, Lemon Squeezy)

### Caching Strategy

- **Public roast posts**: SSG with ISR. `revalidate` triggered on publish/unpublish via `revalidatePath`
- **Gallery/listing pages**: ISR with `revalidate: 60` (1 minute). Revalidated on publish.
- **Admin pages**: No caching. `dynamic = 'force-dynamic'`
- **OG images**: Generated on first request, cached via HTTP `Cache-Control: public, max-age=31536000, immutable`
- **Screenshots**: Served from R2 with `Cache-Control: public, max-age=31536000, immutable`

### Testing Strategy

- **Unit tests (Vitest)**: Utility functions, Zod schema validation, data transformations, slug generation, score-to-severity mapping
- **Integration tests (Vitest)**: Database queries (test against Docker Postgres), Server Actions with mocked auth
- **E2E tests (Playwright)**: Full user flows — gallery browse, roast reading, admin login, create/edit/publish roast, search, filter
- **Test database**: Separate Docker Postgres container for tests. Migrations applied before test suite.

---

## Project Structure

```
roastfolio/
├── src/
│   ├── app/
│   │   ├── layout.tsx                    # Root layout (dark mode, fonts, metadata)
│   │   ├── page.tsx                      # Homepage / Gallery
│   │   ├── roast/
│   │   │   └── [slug]/
│   │   │       ├── page.tsx              # Roast post page (SSG)
│   │   │       └── opengraph-image.tsx   # Dynamic OG image
│   │   ├── category/
│   │   │   └── [category]/
│   │   │       └── page.tsx              # Category filtered gallery
│   │   ├── admin/
│   │   │   ├── layout.tsx                # Admin layout (sidebar, auth guard)
│   │   │   ├── page.tsx                  # Admin dashboard
│   │   │   ├── new/
│   │   │   │   └── page.tsx              # New roast generation
│   │   │   ├── queue/
│   │   │   │   └── page.tsx              # Queue management
│   │   │   ├── published/
│   │   │   │   └── page.tsx              # Published posts management
│   │   │   ├── seed/
│   │   │   │   └── page.tsx              # Content seeding
│   │   │   ├── analytics/
│   │   │   │   └── page.tsx              # Analytics dashboard
│   │   │   ├── health/
│   │   │   │   └── page.tsx              # Integration health checks
│   │   │   └── posts/
│   │   │       └── [id]/
│   │   │           └── edit/
│   │   │               └── page.tsx      # Edit roast post
│   │   ├── login/
│   │   │   └── page.tsx                  # Login page (admin + user)
│   │   ├── register/
│   │   │   └── page.tsx                  # User registration
│   │   ├── pricing/
│   │   │   └── page.tsx                  # Subscription pricing
│   │   ├── api/
│   │   │   ├── webhooks/
│   │   │   │   └── lemonsqueezy/
│   │   │   │       └── route.ts          # Lemon Squeezy webhooks
│   │   │   ├── auth/
│   │   │   │   └── [...all]/
│   │   │   │       └── route.ts          # better-auth API routes
│   │   │   ├── feed/
│   │   │   │   └── route.ts              # RSS/Atom feed
│   │   │   └── sitemap/
│   │   │       └── route.ts              # Dynamic XML sitemap
│   │   ├── proxy.ts                      # Auth middleware (admin route protection)
│   │   └── not-found.tsx                 # Custom 404
│   ├── components/
│   │   ├── ui/                           # shadcn/ui components
│   │   ├── gallery/
│   │   │   ├── gallery-grid.tsx          # Main gallery layout
│   │   │   ├── roast-card.tsx            # Individual gallery card
│   │   │   ├── category-filter.tsx       # Category pill filter bar
│   │   │   ├── search-input.tsx          # Gallery search
│   │   │   └── sort-dropdown.tsx         # Sort options
│   │   ├── roast/
│   │   │   ├── score-badge.tsx           # Circular score badge
│   │   │   ├── severity-badge.tsx        # Severity label badge
│   │   │   ├── screenshot-carousel.tsx   # Horizontal screenshot carousel
│   │   │   ├── section-critique.tsx      # Screenshot + prose layout
│   │   │   ├── pros-cons-list.tsx        # Pros/Cons display
│   │   │   ├── improvement-suggestions.tsx
│   │   │   ├── ai-disclosure.tsx         # AI transparency notice
│   │   │   └── related-roasts.tsx        # Related roast cards
│   │   ├── admin/
│   │   │   ├── sidebar-nav.tsx           # Admin sidebar navigation
│   │   │   ├── domain-input.tsx          # Domain entry + generate
│   │   │   ├── queue-table.tsx           # Queue management table
│   │   │   ├── post-editor.tsx           # Roast post editor
│   │   │   ├── bulk-url-input.tsx        # Bulk URL paste textarea
│   │   │   ├── status-indicator.tsx      # Generation progress
│   │   │   ├── stats-cards.tsx           # Dashboard stat cards
│   │   │   └── health-dashboard.tsx      # Integration health checks
│   │   └── shared/
│   │       ├── header.tsx                # Public site header
│   │       ├── footer.tsx                # Public site footer
│   │       └── category-pill.tsx         # Reusable category pill
│   ├── db/
│   │   ├── index.ts                      # Database connection
│   │   ├── schema.ts                     # Drizzle schema definitions
│   │   ├── migrations/                   # Drizzle migrations
│   │   └── queries/
│   │       ├── posts.ts                  # Post CRUD queries
│   │       ├── queue.ts                  # Queue management queries
│   │       ├── screenshots.ts            # Screenshot queries
│   │       ├── users.ts                  # User queries
│   │       └── analytics.ts             # Analytics queries
│   ├── lib/
│   │   ├── auth.ts                       # better-auth configuration
│   │   ├── r2.ts                         # Cloudflare R2 client
│   │   ├── resend.ts                     # Resend email client
│   │   ├── lemonsqueezy.ts              # Lemon Squeezy helpers
│   │   ├── utils.ts                      # General utilities (cn, slugify, etc.)
│   │   ├── score-utils.ts               # Score → severity, score → color
│   │   └── constants.ts                  # Site types, categories, severity levels
│   ├── actions/
│   │   ├── posts.ts                      # Post CRUD Server Actions
│   │   ├── queue.ts                      # Queue management Server Actions
│   │   ├── seed.ts                       # Content seeding Server Actions
│   │   ├── auth.ts                       # Auth-related Server Actions
│   │   └── generate.ts                   # Trigger generation Server Action
│   └── types/
│       ├── post.ts                       # Post-related types
│       ├── queue.ts                      # Queue-related types
│       └── generation.ts                 # Generation pipeline types
├── scripts/
│   ├── generate-roast.ts                 # Main generation worker script
│   ├── seed-gallery.ts                   # Gallery scraper script
│   ├── process-queue.ts                  # Queue processor (runs generate-roast in loop)
│   └── backup-db.ts                      # Database backup script
├── emails/
│   ├── welcome.tsx                       # Welcome email template
│   ├── password-reset.tsx               # Password reset template
│   └── subscription-confirmed.tsx       # Subscription confirmation
├── tests/
│   ├── unit/
│   │   ├── score-utils.test.ts
│   │   ├── slug.test.ts
│   │   └── schema-validation.test.ts
│   ├── integration/
│   │   ├── db-queries.test.ts
│   │   └── server-actions.test.ts
│   └── e2e/
│       ├── gallery.spec.ts
│       ├── roast-post.spec.ts
│       ├── admin-login.spec.ts
│       ├── admin-publish.spec.ts
│       └── search-filter.spec.ts
├── public/
│   ├── robots.txt
│   └── favicon.ico
├── drizzle.config.ts                     # Drizzle Kit configuration
├── next.config.ts                        # Next.js configuration
├── tailwind.config.ts                    # Tailwind CSS configuration
├── tsconfig.json
├── package.json
├── docker-compose.yml
├── Dockerfile
├── .env.example
└── vitest.config.ts
```

---

## Architectural Boundaries

### Public Surface (No Auth Required)

- `app/page.tsx` — Gallery
- `app/roast/[slug]/page.tsx` — Roast post
- `app/category/[category]/page.tsx` — Category page
- `app/api/feed/route.ts` — RSS
- `app/api/sitemap/route.ts` — Sitemap
- `app/login/page.tsx` — Login
- `app/register/page.tsx` — Register
- `app/pricing/page.tsx` — Pricing

### Admin Surface (Auth Required via proxy.ts)

- `app/admin/**` — All admin routes
- Protected by `proxy.ts` checking session cookie for admin role

### User Surface (Auth Required)

- Account management, subscription status
- Protected by better-auth session check in page components

### Background Processing (Not HTTP)

- `scripts/process-queue.ts` — Long-running queue processor
- `scripts/generate-roast.ts` — Individual roast generation
- `scripts/seed-gallery.ts` — Gallery site scraper
- Run via Docker exec or cron within the container

---

## Cross-Cutting Concerns

### Logging

- `console.log` for development
- Structured JSON logs in production (consider `pino` if needed)
- Generation pipeline: log each step with timestamps for debugging
- Admin actions: log publish/unpublish/delete with post ID

### Environment Variables

```env
# Database
DATABASE_URL=postgresql://roastfolio:password@db:5432/roastfolio

# Cloudflare R2
R2_ENDPOINT=https://xxx.r2.cloudflarestorage.com
R2_ACCESS_KEY_ID=xxx
R2_SECRET_ACCESS_KEY=xxx
R2_BUCKET_NAME=roastfolio-screenshots
R2_PUBLIC_URL=https://screenshots.roastfol.io

# Auth
ADMIN_USERNAME=admin
ADMIN_PASSWORD=xxx
BETTER_AUTH_SECRET=xxx
BETTER_AUTH_URL=https://roastfol.io

# Payments
LEMONSQUEEZY_API_KEY=xxx
LEMONSQUEEZY_WEBHOOK_SECRET=xxx
LEMONSQUEEZY_STORE_ID=xxx

# Email
RESEND_API_KEY=xxx
RESEND_FROM_EMAIL=noreply@roastfol.io

# App
NEXT_PUBLIC_APP_URL=https://roastfol.io
NODE_ENV=production
```

### Security Checklist

- [ ] All admin routes behind auth middleware (proxy.ts)
- [ ] CSRF protection on all mutations (better-auth handles this)
- [ ] Webhook signature verification (Lemon Squeezy)
- [ ] Rate limiting on login endpoint
- [ ] Scraped data sanitized (DOMPurify or similar)
- [ ] No secrets in client bundles (all `NEXT_PUBLIC_` vars audited)
- [ ] HTTPS enforced via Coolify reverse proxy
- [ ] `.env` in `.gitignore`
- [ ] Screenshot content screening before publish
