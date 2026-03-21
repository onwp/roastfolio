---
stepsCompleted:
  - step-01-init
  - step-02-discovery
  - step-02b-vision
  - step-02c-executive-summary
  - step-03-success
  - step-04-journeys
  - step-05-domain-skipped
  - step-06-innovation
  - step-07-project-type
  - step-08-scoping
  - step-09-functional
  - step-10-nonfunctional
  - step-11-polish
  - step-12-complete
inputDocuments: []
workflowType: 'prd'
documentCounts:
  briefs: 0
  research: 0
  brainstorming: 0
  projectDocs: 0
classification:
  projectType: web_app
  domain: general
  complexity: low
  projectContext: greenfield
---

# Product Requirements Document - RoastFolio

**Author:** Admin
**Date:** 2026-03-18
**Domain:** roastfol.io

## Executive Summary

RoastFolio is a public-facing design critique platform that delivers brutally honest, section-by-section roasts of website and landing page designs. Each post dissects a site's visual design, UX patterns, conversion elements, and overall aesthetic with a savage-but-constructive tone — backed by automated screenshots, scoring, and actionable improvement suggestions.

The content engine is fully automated: an admin enters a domain URL via a dashboard, and Claude Code CLI handles the complete pipeline — crawling, screenshotting, analyzing layout/color/typography/CTA placement, categorizing, scoring (0-100), and producing a publication-ready roast article. The platform launches pre-seeded with hundreds of sites scraped from existing design galleries (saaslandingpage.com, landingfolio.com, lapa.ninja), eliminating the cold-start problem entirely.

**Target users:** Designers seeking entertainment and learning, developers wanting design awareness, founders checking if their site communicates competence, and the design Twitter/X community hungry for shareable critique content.

**Problem solved:** Design critique content is inherently viral and educational, but no one produces it at scale with consistent quality and structure. Manual design reviews are slow, subjective, and expensive. RoastFolio automates the entire pipeline while maintaining a consistent, entertaining editorial voice.

### What Makes This Special

- **Zero-writer content pipeline**: Domain URL → published roast with no human writer. Claude Code CLI generates screenshots, section analysis, scoring, pros/cons, improvement suggestions.
- **Content seeding at scale**: Bulk import from curated design galleries provides 500+ sites ready to roast on day one.
- **Viral scoring mechanic**: A 0-100 Roast Score with auto-generated OG images drives social sharing and click-through.
- **Section-by-section depth**: Each roast breaks down hero, navigation, CTA, typography, color palette, footer, mobile responsiveness — with screenshot evidence.
- **Screensdesign-inspired UX**: Gallery layout with horizontal screenshot carousels, category/score filters, search.

## Project Classification

- **Project Type:** Web application (Next.js 16, SSR/SSG hybrid content platform with admin dashboard)
- **Domain:** Content/media — design critique niche
- **Complexity:** Low — single admin, no multi-tenancy, no regulated data
- **Project Context:** Greenfield

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router, SSG/SSR hybrid) |
| Database | PostgreSQL 18 Alpine (Docker) |
| Auth | better-auth (admin + user registration) |
| Payments | Lemon Squeezy (SaaS subscriptions) |
| Image Storage | Cloudflare R2 (S3-compatible, zero egress) |
| Email | Resend + React Email |
| Screenshots | Playwright (headless browser) |
| Content Generation | Claude Code CLI (admin's subscription) |
| Testing | Vitest (unit) + Playwright (E2E) |
| Deployment | Docker Compose on Hetzner VPS via Coolify |

## Success Criteria

### User Success

- Visitors spend > 3 minutes on roast posts (deep engagement, not skim-and-bounce)
- Readers discover design flaws on their own sites and share or return within 7 days
- Roast Score (0-100) + OG image drives social shares and click-through from X/LinkedIn
- Category and severity filters help users find relevant roasts quickly

### Business Success

| Timeline | Target |
|----------|--------|
| 3 months | 100+ posts, 10K monthly uniques, 500 newsletter subscribers |
| 6 months | 500+ posts, 50K monthly uniques, 20+ "Roast My Site" requests/week |
| 12 months | 100K monthly uniques, recognized design critique brand, active monetization |

Content velocity: 5+ roasts per day via Claude Code CLI pipeline.

### Technical Success

- Content pipeline: domain → complete roast with screenshots in < 10 minutes
- Lighthouse Performance > 90 on all public pages
- Screenshots captured reliably at desktop (1440px) and mobile (375px) viewports
- Uptime: 99.5%+ on Hetzner/Coolify deployment
- Unit tests for all utilities, E2E tests for critical flows

### Measurable Outcomes

| Metric | MVP Target | Growth Target |
|--------|-----------|---------------|
| Published roasts | 50+ at launch (seeded) | 500+ by month 6 |
| Monthly uniques | 5,000 | 100,000 |
| Avg time on post | > 2 min | > 3 min |
| Social shares/post | 5+ | 25+ |
| Roast generation time | < 10 min | < 5 min |
| Newsletter subscribers | 100 | 5,000 |

## Product Scope

### MVP (Phase 1)

**Must-Have Capabilities:**
1. Public gallery with card grid, horizontal screenshot carousels, category filters, search, sort by date/score
2. Roast post page with Roast Score, section-by-section analysis, screenshots, pros/cons, severity badge
3. Admin dashboard: login, create/edit/publish/unpublish roasts, queue management
4. Content generation: enter domain → Claude Code CLI generates structured roast
5. Content seeding: import URLs from saaslandingpage.com, landingfolio.com, lapa.ninja
6. Bulk URL import and batch generation queue
7. Dynamic OG images (Roast Score + site thumbnail)
8. SEO: sitemap, meta tags, JSON-LD, clean slugs
9. RSS feed
10. better-auth: admin login + user registration
11. Lemon Squeezy: subscription plans (free + pro)
12. Cloudflare R2 screenshot storage
13. Resend + React Email for transactional emails
14. Unit tests (Vitest) + E2E tests (Playwright)
15. Docker Compose deployment (Coolify-ready)

### Phase 2 (Growth)

- "Roast My Site" public submission form
- Newsletter via Resend + React Email (weekly digest)
- Pro subscriptions via Lemon Squeezy (detailed reports, priority requests)
- Comparison roasts ("Stripe vs Paddle: Landing Page Showdown")
- Re-roast tracking (roast again after 6 months, show improvement/decline)
- Leaderboard (best/worst sites by Roast Score)
- Community voting (agree/disagree with roast points)
- Lighthouse score integration
- Color palette & typography extraction

### Phase 3 (Vision)

- Embeddable "Roasted by RoastFolio" badge (backlink machine)
- AI-powered "Fix This" suggestions (CSS/color/typography recommendations)
- Heatmap predictions (AI-predicted attention maps)
- Design trend reports (monthly aggregated)
- Multi-page roasts (pricing, about, blog pages separately)
- API for programmatic roast data access
- Wayback Machine integration (design evolution over time)

## User Journeys

### Journey 1: Derya the Design-Curious Developer (Public Visitor)

**Opening Scene:** Derya is a frontend developer in Istanbul who just launched a SaaS landing page. She spots a post on X: "Notion's landing page just got a 41/100 on RoastFolio" with a brutal OG image. She clicks, intrigued.

**Rising Action:** She lands on the roast post. The page loads instantly — clean gallery layout, full-page screenshot in a horizontal carousel. She scrolls through section-by-section breakdowns: hero analysis, navigation critique, CTA roast, typography analysis, color palette extraction. Each section has a screenshot. Pros and cons are balanced.

**Climax:** The CTA section calls out: "Floating CTAs with low-contrast text against gradient backgrounds — conversion suicide." Derya realizes her own landing page does exactly this.

**Resolution:** She bookmarks RoastFolio, subscribes to RSS, browses "SaaS" category roasts, and redesigns her CTA section that evening using the improvement suggestions. She shares the Notion roast on X. She comes back weekly.

**Capabilities revealed:** Gallery, filters, search, roast post page, section screenshots, OG images, RSS, mobile UX.

---

### Journey 2: Admin the Admin (Content Producer)

**Opening Scene:** Monday morning. Admin opens the admin dashboard, logs in. He has 15 sites queued from weekend content seeding and 3 new domains from Product Hunt.

**Rising Action:** He enters `linear.app` and clicks "Generate." Status: "Screenshotting... Analyzing... Generating..." Meanwhile, he reviews overnight roasts. `cal.com` looks good — score 72, 8 sections. He tweaks one section's tone, bumps severity to "Medium Roast."

**Climax:** He publishes 5 roasts in rapid succession. Opens "Bulk Seed," pastes 50 URLs from lapa.ninja, selects "SaaS" category, hits "Queue All."

**Resolution:** By end of day: 8 published, 53 queued. Total: 142 published. Yesterday's posts: 2,300 views. The Notion roast still trending at 800 views/day.

**Capabilities revealed:** Login, roast generator, editor, publisher, queue manager, bulk import, seeding, analytics.

---

### Journey 3: Mehmet the Founder (Ego Search)

**Opening Scene:** Mehmet, CEO of a B2B SaaS startup, gets a Slack message from his VP of Marketing: "Someone roasted our landing page" with a RoastFolio link.

**Rising Action:** His site scored 38/100 — "Absolute Inferno." Section-by-section dissection stings: "A headline this vague could belong to literally any company." His 12-item mega-menu is "a graveyard of features nobody asked for." But the "Pros" section praises his color palette and testimonials.

**Climax:** Improvement suggestions are specific: "Reduce hero CTAs to one. Move social proof above the fold. Your pricing page link is buried 3 levels deep." Exactly what his designer proposed last quarter.

**Resolution:** Mehmet forwards the roast to his team: "Let's fix all of these." Posts it on LinkedIn self-deprecatingly. It goes mildly viral. He bookmarks RoastFolio to check competitor scores.

**Capabilities revealed:** Direct linking, balanced pros/cons, improvement suggestions, severity badges, SEO-friendly slugs.

---

### Journey 4: Content Seeding Pipeline (System Journey)

**Opening Scene:** Before launch, the system needs hundreds of sites pre-loaded.

**Rising Action:** Admin enters gallery source URLs. The scraper extracts site entries: name, URL, category. Deduplication runs: 340 from saaslandingpage.com, 280 from landingfolio.com, 190 from lapa.ninja → 650 unique sites queued.

**Climax:** Admin removes 30 dead/irrelevant sites, triggers batch generation. Over 48 hours, Claude Code CLI processes the queue.

**Resolution:** 520 published roasts across 12 categories at launch.

**Capabilities revealed:** Scraper, deduplication, batch queue, dead link detection, bulk review, category assignment.

---

### Journey Requirements Summary

| Journey | Key Capabilities |
|---------|-----------------|
| Derya (Visitor) | Gallery, filters, search, roast post, screenshots, OG images, RSS, mobile UX |
| Admin (Admin) | Login, generator, editor, publisher, queue, bulk import, seeding, analytics |
| Mehmet (Ego Search) | Direct links, balanced critique, suggestions, severity badges, SEO slugs |
| Content Seeding | Scraper, dedup, batch queue, dead link detection, bulk review, categories |

## Innovation & Novel Patterns

### Detected Innovation Areas

1. **AI-automated content pipeline at editorial quality** — Claude Code CLI (user's existing subscription, zero marginal API cost) generates publication-ready design critiques from just a URL. No fine-tuned model needed.

2. **Content seeding via gallery scraping** — Solving cold-start by bulk-importing from curated galleries and batch-roasting them. Gallery aggregation + AI critique at scale is unprecedented.

3. **Structured roast schema** — Standardized JSON structure (score, severity, sections, pros, cons, suggestions) ensures consistency while prose stays creative. Programmatic editorial: template-driven structure, AI-generated substance.

4. **Viral-by-design scoring** — The 0-100 Roast Score + auto-generated OG images = built-in sharing mechanic engineered for social virality.

### Competitive Landscape

| Competitor | What They Do | What They Don't |
|-----------|-------------|----------------|
| screensdesign.com | Screenshot gallery | No critique or analysis |
| landingfolio.com | Landing page inspiration | No scoring, no critique |
| lapa.ninja | Landing page gallery | No analysis |
| uxcel.com | Design education | Not critique entertainment |

No one does automated, opinionated, section-by-section design roasts at scale.

### Validation Approach

- **Content quality**: 20 blind-rated roasts (AI vs human). Target: 70%+ indistinguishable.
- **Engagement**: Launch with 50 seeded roasts. Target: > 2 min time-on-page, > 5 shares/post.
- **Pipeline reliability**: 100 domains through CLI. Target: 90%+ usable without manual intervention.

### Risk Mitigation

| Risk | Mitigation |
|------|-----------|
| AI roasts feel generic | Structured schema with varied section analysis; tone calibration in prompts |
| Screenshot capture fails | Fallback to full-page-only; skip section-level for problematic sites |
| Legal pushback | Factual critique + pros alongside cons; commentary/criticism = protected speech |
| Gallery sources block scraping | Respectful rate limiting; multiple sources; manual import fallback |
| Claude Code CLI rate limits | Batch processing with delays; queue with retry logic |

## Web Application Architecture

### Rendering Strategy

- **Public roast posts**: SSG via `generateStaticParams` or ISR with `revalidate` on publish
- **Gallery/listing pages**: ISR with revalidation on new publishes
- **Admin dashboard**: SSR with auth guard, no caching
- **Mutations**: Server Actions for admin CRUD. Route Handlers for scraping pipeline.

### Browser & Responsive Design

- Modern evergreen browsers (Chrome, Firefox, Safari, Edge — last 2 versions)
- Mobile-first public pages; desktop-optimized admin dashboard
- Screenshot carousels: horizontal scroll (desktop), swipeable (mobile)
- Breakpoints: mobile (< 768px), tablet (768-1024px), desktop (> 1024px)

### SEO Strategy

- **URLs**: `roastfol.io/roast/[slug]` — keyword-rich slugs
- **OG images**: Auto-generated per roast (Satori) — Roast Score + site thumbnail + branding
- **Structured data**: JSON-LD `Article` schema
- **Sitemap**: Auto-generated XML, updated on publish
- **Meta tags**: Unique title/description per roast, category pages, homepage
- **RSS**: Atom feed at `/feed.xml`
- **robots.txt**: Allow public, block admin routes

### Performance Targets

| Metric | Target |
|--------|--------|
| Lighthouse Performance | > 90 |
| LCP | < 2.5s |
| FID | < 100ms |
| CLS | < 0.1 |
| TTFB | < 200ms (static pages) |
| Image format | WebP/AVIF via next/image |
| JS bundle (public) | < 150KB gzipped |

### Implementation Notes

- **Database**: PostgreSQL 18 Alpine in Docker — posts, categories, sections, screenshots, queue, users
- **Image storage**: Cloudflare R2 (S3-compatible, zero egress). Public URLs stored in DB.
- **Auth**: better-auth for admin + user registration. Admin also has .env credential fallback. Cookie sessions (httpOnly, secure, sameSite).
- **Content generation**: Abstracted generation interface (primary: Claude Code CLI as subprocess, future: direct API fallback). Structured JSON output validated before DB insert.
- **Screenshots**: Playwright headless — full-page + sections at 1440px (desktop) and 375px (mobile). Local filesystem cache with async R2 upload for resilience.
- **Content safety**: NSFW/inappropriate content screening on generated screenshots before publishing.
- **Scraping safety**: All scraped data sanitized before storage (XSS prevention).
- **Deployment**: Docker Compose on Hetzner VPS via Coolify. Next.js standalone output mode.

## Functional Requirements

### Content Discovery & Browsing

- FR1: Visitors can browse a gallery of published roast posts displayed as cards with thumbnails, site names, Roast Scores, and severity badges
- FR2: Visitors can filter roast posts by category (SaaS, E-commerce, Portfolio, Agency, Landing Page, etc.)
- FR3: Visitors can search roast posts by site name, domain, or keyword
- FR4: Visitors can sort roast posts by date published, Roast Score (ascending/descending), or category
- FR5: Visitors can view a horizontal carousel of screenshots for each roast card in the gallery

### Roast Post Consumption

- FR6: Visitors can view a full roast post with overall Roast Score (0-100) and severity badge
- FR7: Visitors can read section-by-section design analysis with corresponding screenshots (hero, navigation, CTA, typography, color palette, footer, mobile responsiveness)
- FR8: Visitors can view pros and cons for each roasted site
- FR9: Visitors can view improvement suggestions for the roasted site
- FR10: Visitors can view extracted color palette and typography information
- FR11: Visitors can view both desktop and mobile screenshots for each section

### Content Sharing & Distribution

- FR12: The system generates dynamic OG images per roast post (Roast Score + site thumbnail + branding)
- FR13: Visitors can share roast posts via direct URL with SEO-friendly slugs
- FR14: Visitors can subscribe to an RSS/Atom feed of published roasts
- FR15: The system generates and maintains an XML sitemap
- FR16: The system renders JSON-LD Article structured data on each roast post

### Admin Content Generation

- FR17: Admin can enter a domain URL to trigger roast generation via Claude Code CLI
- FR18: Admin can view generation job status (queued, screenshotting, analyzing, generating, complete, failed)
- FR19: The system captures full-page and section-level screenshots at desktop (1440px) and mobile (375px) viewports
- FR20: The system uploads screenshots to Cloudflare R2 and stores public URLs
- FR21: The system generates structured roast content (score, severity, sections, pros, cons, suggestions)
- FR22: Admin can review generated content before publishing

### Admin Content Management

- FR23: Admin can edit any field of a roast post (title, score, severity, section content, pros, cons, suggestions)
- FR24: Admin can publish or unpublish roast posts
- FR25: Admin can delete roast posts
- FR26: Admin can preview a roast post before publishing
- FR27: Admin can assign or change categories
- FR28: Admin can view all posts with status (draft, published, failed)

### Content Seeding & Bulk Operations

- FR29: Admin can import site URLs, names, and categories from gallery sources (saaslandingpage.com, landingfolio.com, lapa.ninja)
- FR30: Admin can paste a bulk list of URLs to add to the generation queue
- FR31: The system deduplicates imported URLs against existing entries
- FR32: The system detects and flags dead links during import
- FR33: Admin can manage the generation queue (view, reorder, remove, retry failed)
- FR34: Admin can trigger batch generation for queued items

### Authentication & User Management

- FR35: Admin can log in using environment variable credentials
- FR36: Visitors can register for a user account (email/password via better-auth)
- FR37: Registered users can log in and manage their account
- FR38: The system sends transactional emails (registration, password reset) via Resend + React Email
- FR39: Users can subscribe to premium plans via Lemon Squeezy checkout
- FR40: The system syncs subscription status via Lemon Squeezy webhooks
- FR41: Premium subscribers can access gated features (detailed reports, priority roast requests)

### Analytics & Monitoring

- FR42: Admin can view basic analytics (view counts per post, total views, trending posts)
- FR43: Admin can view pipeline statistics (total published, queued, failed, success rate)

### Content Quality & Safety

- FR44: Admin can set an auto-publish quality threshold — roasts above the threshold publish automatically, below require manual review
- FR45: The system screens generated screenshots for NSFW/inappropriate content before publishing
- FR46: The system adapts roast scoring criteria based on site type (SaaS, portfolio, e-commerce, agency, blog) — each type has its own evaluation rubric

### Transparency & Trust

- FR47: Each published roast displays an AI disclosure statement ("This analysis was generated by AI and focuses on design patterns, UX conventions, and conversion best practices")
- FR48: Site owners can submit takedown requests via a contact form; admin can process, approve, or deny requests

### System Health

- FR49: Admin can view a health check dashboard showing integration status (R2, Lemon Squeezy, CLI availability, DB connection) with green/red indicators

## Non-Functional Requirements

### Performance

- Public pages: LCP < 1.5s, Lighthouse > 90 (SSG static files)
- Admin dashboard: interactions < 2s (SSR, single-user)
- Content generation: < 10 minutes per domain (asynchronous)
- Screenshot capture: < 30 seconds per viewport
- Search: < 500ms for up to 10,000 posts
- OG images: generated on first request, cached indefinitely
- Images: Cloudflare R2 with aggressive caching, WebP/AVIF via next/image, lazy loading

### Security

- Admin auth: session cookies (httpOnly, secure, sameSite), brute-force rate limiting
- User auth: better-auth with bcrypt/argon2 hashing, CSRF protection
- Payments: no card data stored locally — Lemon Squeezy handles all payment data. Webhook signature verification.
- API: admin routes behind auth middleware, rate limiting on public endpoints
- Content generation: Claude Code CLI in isolated subprocess, no user-supplied code execution. Max 2 concurrent generations (queue concurrency limit).
- Scraped data: all HTML/text from external gallery sites sanitized before DB storage (XSS prevention)
- Screenshot content: NSFW/inappropriate content screening before publishing
- Secrets: .env files never committed. Coolify manages production env vars.
- HTTPS enforced via Coolify/reverse proxy

### Scalability

- 10,000+ published roasts without gallery/search degradation (PostgreSQL indexes on slug, category, score, published_at)
- ~150K images at 10K posts — Cloudflare R2 handles bandwidth trivially
- 100K monthly pageviews without infrastructure changes (SSG = minimal server load, 2GB RAM Docker container)
- Generation queue: 1,000+ items, sequential processing (not time-critical)

### Accessibility

- WCAG 2.1 AA for public pages
- Semantic HTML, heading hierarchy, alt text on all screenshots
- Keyboard navigable gallery and carousels
- 4.5:1 contrast ratio on score badges and severity labels
- `prefers-reduced-motion` respected for carousel animations

### Integration

- **Cloudflare R2**: S3-compatible API, pre-signed upload URLs, public serving URLs
- **Lemon Squeezy**: webhook integration (subscription created/updated/cancelled/payment_failed), checkout overlay
- **Resend**: transactional email API, React Email templates
- **Claude Code CLI**: subprocess with structured JSON output, error handling for failures/timeouts/rate limits
- **Gallery sites**: HTTP scraping at 1 req/sec, graceful fallback on blocks or structure changes

### Reliability

- 99.5%+ uptime for public pages (Coolify rolling deploys)
- PostgreSQL: daily Docker volume backups
- Cloudflare R2: 11 9's durability for screenshots
- Failed generations: logged with details, retryable from queue, no data loss
- Zero-downtime deploys via Coolify with container health checks
- Screenshot upload resilience: local filesystem cache with async R2 upload retry. Roast marked "pending images" until uploads complete.
- Generation atomicity: queue status written before generation starts. Generation writes to temp storage, commits on completion. No partial data on crash.

## Advanced Elicitation Insights

### Brand Voice & Positioning

- **Tagline**: "The honest design feedback nobody else will give you"
- **Prose style**: "Tasting notes" approach in prompts — distinctive, opinionated language (e.g., "hints of Y2K nostalgia, an overwhelming bouquet of gradients, finishes with a hollow CTA aftertaste")
- **AI disclosure builds trust**: Transparency about AI authorship positions RoastFolio as honest, not deceptive. Cite objective standards (WCAG, conversion research) to bolster credibility.

### Category-Aware Scoring

Roast scoring criteria must adapt to site type. A portfolio site should not be penalized for breaking SaaS CTA conventions. Site types and their evaluation rubrics:

| Site Type | Primary Criteria | De-emphasized |
|-----------|-----------------|---------------|
| SaaS Landing Page | CTA clarity, conversion flow, pricing visibility, social proof | Creative expression |
| Portfolio | Visual impact, personality, project showcase, navigation | CTA optimization |
| E-commerce | Product visibility, trust signals, checkout flow, search | Artistic expression |
| Agency | Case studies, credibility, contact accessibility | Conversion metrics |
| Blog/Content | Readability, typography, content hierarchy, load time | CTA placement |

### Content Generation Resilience

- **Generation interface abstraction**: Primary backend is Claude Code CLI (user's subscription). Interface designed to support alternative backends (direct Anthropic API, other LLM providers) if CLI availability changes.
- **Auto-publish threshold**: Roasts above a configurable quality confidence score publish automatically. Only edge cases require manual review. Prevents admin review becoming a bottleneck.
- **Prompt template rotation**: Maintain multiple prompt personality variants to prevent content from becoming formulaic over time. Track engagement per variant.

### Viral Mechanics (Phase 2 Enhancement)

- **Before/after OG images**: Instead of score-only OG cards, show original hero section vs. AI-suggested improvement side-by-side. Higher click-through potential.
- **"Aged Roasts" section**: Curated collection showing which roasted sites have improved since being critiqued. Recurring content format.

### Key Risks Identified via Elicitation

| Risk | Probability | Impact | Mitigation |
|------|------------|--------|-----------|
| Content quality plateau after 200+ roasts | High | High | Prompt template rotation, personality variants, engagement tracking per variant |
| AI hallucinated critique (factually wrong claims) | Medium | High | Validate output against screenshots, sanity-check score ranges, admin review |
| NSFW content in screenshots | Medium | Medium | Content screening before publish, manual flag option |
| DMCA takedown for screenshots | Medium | Medium | Fair use (commentary/criticism), honor takedowns promptly, takedown form |
| Competitor copies concept | Medium | Low | First-mover content catalog (500+ posts), brand voice, SEO advantage |
| Admin review bottleneck | High | Medium | Auto-publish threshold, quality confidence scoring |
| Gallery scraper breaks on source changes | High | Medium | Modular adapters per source, manual CSV fallback, failure alerts |
