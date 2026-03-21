---
stepsCompleted: [1, 2, 3, 4]
inputDocuments:
  - prd.md
  - ux-design-specification.md
  - architecture.md
---

# RoastFolio - Epic Breakdown

## Overview

This document decomposes the PRD (49 FRs), UX Design Specification, and Architecture decisions into implementable epics and stories for RoastFolio (roastfol.io).

## Requirements Inventory

### Functional Requirements

FR1-FR5: Content Discovery & Browsing (gallery, filters, search, sort, carousel)
FR6-FR11: Roast Post Consumption (score, sections, pros/cons, suggestions, screenshots)
FR12-FR16: Content Sharing & Distribution (OG images, URLs, RSS, sitemap, JSON-LD)
FR17-FR22: Admin Content Generation (trigger, status, screenshots, R2 upload, structured content, review)
FR23-FR28: Admin Content Management (edit, publish, delete, preview, categories, status list)
FR29-FR34: Content Seeding & Bulk Operations (import, bulk paste, dedup, dead links, queue, batch)
FR35-FR41: Authentication & User Management (admin login, registration, account, email, subscriptions, webhooks, premium)
FR42-FR43: Analytics & Monitoring (view counts, pipeline stats)
FR44: Auto-publish quality threshold
FR45: NSFW screenshot screening
FR46: Category-aware scoring rubrics
FR47: AI disclosure on roasts
FR48: Takedown request workflow
FR49: Health check dashboard

### Non-Functional Requirements

- Performance: LCP < 1.5s public, < 2s admin, < 10min generation
- Security: Session auth, CSRF, rate limiting, webhook verification, XSS prevention
- Scalability: 10K+ posts, 150K images, 100K monthly pageviews
- Accessibility: WCAG 2.1 AA, 4.5:1 contrast, keyboard nav, screen readers
- Reliability: 99.5% uptime, daily backups, generation retry, zero-downtime deploys

### Additional Requirements (Architecture)

- ADR-001: Next.js 16 App Router, standalone output
- ADR-002: PostgreSQL 18 + Drizzle ORM
- ADR-003: better-auth + .env admin
- ADR-004: Cloudflare R2 for images
- ADR-005: Claude Code CLI generation pipeline
- ADR-006: Lemon Squeezy payments
- ADR-007: Resend + React Email
- ADR-008: Playwright for screenshots
- ADR-009: Docker Compose + Coolify deployment

### UX Design Requirements

- UX-DR1: Dark mode default ("Midnight Ember" theme)
- UX-DR2: screensdesign.com-inspired gallery layout (left sidebar + carousel)
- UX-DR3: Circular RoastScoreBadge with color-coded scores
- UX-DR4: SeverityBadge system (5 levels)
- UX-DR5: Section-by-section screenshot + critique layout
- UX-DR6: Mobile-first responsive with sheet navigation
- UX-DR7: Admin sidebar navigation pattern
- UX-DR8: Skeleton loading states for all dynamic content
- UX-DR9: Geist Sans + Geist Mono typography system
- UX-DR10: AI disclosure component on all roast posts

### FR Coverage Map

| Epic | FRs Covered | NFRs Addressed |
|------|-------------|----------------|
| Epic 1: Project Foundation | — | Performance, Security, Accessibility |
| Epic 2: Public Gallery & Roast Reading | FR1-FR16, FR47 | Performance, Accessibility, SEO |
| Epic 3: Admin Auth & Dashboard Shell | FR35, FR28, FR42-FR43, FR49 | Security |
| Epic 4: Content Generation Pipeline | FR17-FR22, FR44-FR46 | Reliability |
| Epic 5: Admin Content Management | FR23-FR27 | — |
| Epic 6: Content Seeding & Bulk Ops | FR29-FR34 | — |
| Epic 7: User Auth & Subscriptions | FR36-FR41 | Security |
| Epic 8: Takedown & Polish | FR48 | Accessibility |

## Epic List

1. **Epic 1: Project Foundation** — Set up Next.js 16, PostgreSQL, Docker, shadcn/ui, Drizzle, basic layout
2. **Epic 2: Public Gallery & Roast Reading** — Gallery page, roast post page, SEO, RSS, OG images
3. **Epic 3: Admin Auth & Dashboard Shell** — Admin login, dashboard layout, analytics, health checks
4. **Epic 4: Content Generation Pipeline** — Screenshot capture, Claude Code CLI, R2 upload, queue processing
5. **Epic 5: Admin Content Management** — Edit, publish, unpublish, delete, preview, categories
6. **Epic 6: Content Seeding & Bulk Operations** — Gallery scraper, bulk import, dedup, batch generation
7. **Epic 7: User Auth & Subscriptions** — User registration, better-auth, Lemon Squeezy, Resend emails
8. **Epic 8: Takedown & Polish** — Takedown requests, accessibility audit, final polish

---

## Epic 1: Project Foundation

**Goal:** Set up the complete development environment with Next.js 16, PostgreSQL, Docker, shadcn/ui dark theme, Drizzle ORM, and deploy to Coolify. After this epic, the app boots, connects to the database, and renders the dark-themed shell.

### Story 1.1: Initialize Next.js 16 Project with Docker

As a developer,
I want to scaffold a Next.js 16 project with Docker Compose (app + PostgreSQL 18 Alpine),
So that I have a working local development environment.

**Acceptance Criteria:**

**Given** a fresh clone of the repository
**When** I run `docker compose up`
**Then** Next.js starts on port 3000 and PostgreSQL starts on port 5432
**And** the app renders a "Hello RoastFolio" page
**And** `next.config.ts` has `output: 'standalone'` configured
**And** `proxy.ts` exists at the correct location (same level as `app/`)
**And** TypeScript, ESLint, and Tailwind CSS are configured

### Story 1.2: Configure shadcn/ui with Dark Theme

As a developer,
I want to initialize shadcn/ui with the "Midnight Ember" dark theme and Geist fonts,
So that all UI components follow the RoastFolio visual design.

**Acceptance Criteria:**

**Given** the Next.js project from Story 1.1
**When** I initialize shadcn/ui
**Then** CSS variables match the Midnight Ember palette (--background: #0a0a0b, --foreground: #fafafa, etc.)
**And** Geist Sans and Geist Mono are loaded via next/font
**And** dark mode is the default (`className="dark"` on `<html>`)
**And** the root layout applies the font variables and dark theme
**And** base shadcn components are installed (Button, Card, Input, Badge, Skeleton, Tabs, DropdownMenu, Sheet, Tooltip, Dialog)

### Story 1.3: Set Up Drizzle ORM with Database Schema

As a developer,
I want to define the complete database schema using Drizzle ORM and run migrations,
So that all tables exist in PostgreSQL for the application.

**Acceptance Criteria:**

**Given** the running PostgreSQL container
**When** I run `npx drizzle-kit push`
**Then** all tables are created: posts, sections, screenshots, categories, queue, users
**And** all indexes are created per the architecture document
**And** the `src/db/schema.ts` file defines all tables with proper types
**And** `src/db/index.ts` exports a configured Drizzle client
**And** `drizzle.config.ts` points to the correct database URL
**And** full-text search index exists on posts table

### Story 1.4: Create Public Layout Shell

As a visitor,
I want to see a dark-themed header with logo, search placeholder, and category pills,
So that I understand the site's purpose and navigation.

**Acceptance Criteria:**

**Given** I navigate to the homepage
**When** the page loads
**Then** I see a dark-themed header with "RoastFolio" logo text
**And** a search input placeholder ("Search roasts...")
**And** category filter pills (All, SaaS, E-commerce, Portfolio, Agency, Landing Page)
**And** a sort dropdown placeholder
**And** a footer with RSS, About, and Submit Site links
**And** the layout is responsive (Sheet navigation on mobile)
**And** the page passes Lighthouse accessibility checks

### Story 1.5: Create Admin Layout Shell

As an admin,
I want a sidebar navigation layout for the dashboard,
So that I can navigate between admin sections.

**Acceptance Criteria:**

**Given** I navigate to `/admin`
**When** the page loads
**Then** I see a left sidebar (240px) with navigation items: Dashboard, New Roast, Queue, Published, Seed, Analytics, Health
**And** the main content area shows placeholder content
**And** the sidebar has the RoastFolio logo at the top
**And** the layout uses dark theme consistent with public pages
**And** `/admin` routes are behind a placeholder auth check (to be connected in Epic 3)

---

## Epic 2: Public Gallery & Roast Reading

**Goal:** Build the complete public-facing experience — gallery page with card grid, roast post page with section-by-section reading, SEO (OG images, sitemap, RSS, JSON-LD), and AI disclosure. After this epic, visitors can browse and read roasts (data seeded manually for now).

### Story 2.1: Build Gallery Card Component

As a visitor,
I want to see roast cards with site name, favicon, score badge, severity, category, and screenshot carousel,
So that I can quickly scan available roasts.

**Acceptance Criteria:**

**Given** published roasts exist in the database
**When** I view the gallery page
**Then** each card shows: site favicon, site name, RoastScoreBadge (circular, color-coded), SeverityBadge, category pill
**And** the right side shows a horizontal ScreenshotCarousel with thumbnail screenshots
**And** the card layout matches screensdesign.com's left-sidebar + right-content pattern
**And** clicking a card navigates to `/roast/[slug]`
**And** cards use Skeleton loading while data fetches
**And** the RoastScoreBadge colors match the score ranges (0-30 red, 31-50 orange, 51-70 yellow, 71-85 green, 86-100 cyan)

### Story 2.2: Implement Gallery Filtering, Search, and Sort

As a visitor,
I want to filter by category, search by site name, and sort by date or score,
So that I can find roasts relevant to my interests.

**Acceptance Criteria:**

**Given** I am on the gallery page
**When** I click a category pill (e.g., "SaaS")
**Then** only roasts in that category are displayed (without full page reload)
**And** the URL updates with search params (`?category=saas`)
**When** I type in the search input
**Then** results filter by site name, domain, or keyword within 500ms
**When** I select a sort option (Date, Score High→Low, Score Low→High)
**Then** roasts reorder accordingly
**And** the "All" pill clears the category filter
**And** filters work on mobile with Sheet-based navigation

### Story 2.3: Build Roast Post Page

As a visitor,
I want to read a full roast with score, severity, section-by-section analysis, pros, cons, and suggestions,
So that I get an entertaining and educational design critique.

**Acceptance Criteria:**

**Given** I navigate to `/roast/[slug]`
**When** the page loads
**Then** I see: ScoreHero (large score badge + severity + site name + domain + date)
**And** a full-page screenshot with desktop/mobile toggle tabs
**And** an overall summary section
**And** section-by-section analysis (SectionCritique components): screenshot + critique prose for each section
**And** each section shows a mini score badge
**And** ProConsList with green checks (pros) and red X marks (cons)
**And** ImprovementSuggestions as a numbered list
**And** AiDisclosure component with transparency statement (FR47)
**And** the page is SSG with `generateStaticParams`
**And** max content width is 800px for readable line lengths

### Story 2.4: Implement Dynamic OG Images

As a visitor sharing a roast on social media,
I want the shared link to show a rich preview with the Roast Score and site thumbnail,
So that my followers are compelled to click.

**Acceptance Criteria:**

**Given** a published roast exists
**When** the roast URL is shared on X/LinkedIn/Slack
**Then** the OG image shows: RoastFolio branding, site name, Roast Score badge (large), severity label, and a thumbnail of the site
**And** the OG image is generated via `opengraph-image.tsx` using Satori
**And** the image is 1200x630px
**And** the image is cached with `Cache-Control: public, max-age=31536000, immutable`
**And** meta tags include `og:title`, `og:description`, `og:image`, `twitter:card=summary_large_image`

### Story 2.5: Implement RSS Feed, Sitemap, and JSON-LD

As a visitor or search engine,
I want RSS, sitemap, and structured data,
So that I can subscribe to new roasts and the site ranks well in search.

**Acceptance Criteria:**

**Given** published roasts exist
**When** I access `/api/feed`
**Then** I receive a valid Atom/RSS feed with all published roasts (title, link, description, date)
**When** I access `/api/sitemap`
**Then** I receive a valid XML sitemap listing all published roast URLs and category pages
**When** I view a roast post page source
**Then** JSON-LD `Article` schema is present with author, datePublished, description, image
**And** `robots.txt` allows all public pages and blocks `/admin/*`
**And** each roast page has unique `<title>` and `<meta name="description">`

### Story 2.6: Implement Related Roasts and Share Buttons

As a visitor,
I want to see related roasts and share the current roast easily,
So that I can continue browsing and share with others.

**Acceptance Criteria:**

**Given** I am on a roast post page
**When** I scroll to the bottom
**Then** I see 3-4 related roast cards (same category, random selection)
**And** share buttons for X, LinkedIn, and Copy Link are visible
**When** I click "Copy Link"
**Then** the roast URL is copied to clipboard with a toast confirmation

---

## Epic 3: Admin Auth & Dashboard Shell

**Goal:** Implement admin authentication (.env-based login), dashboard with stats, analytics view, and health check dashboard. After this epic, admin can log in and see overview data.

### Story 3.1: Implement Admin Login

As an admin,
I want to log in with credentials stored in environment variables,
So that only I can access the dashboard.

**Acceptance Criteria:**

**Given** I navigate to `/login`
**When** I enter the correct username and password (from `ADMIN_USERNAME` and `ADMIN_PASSWORD` env vars)
**Then** a session cookie is set (httpOnly, secure, sameSite=lax)
**And** I am redirected to `/admin`
**When** I enter incorrect credentials
**Then** I see an error message "Invalid credentials"
**And** the login endpoint is rate-limited (max 5 attempts per minute)
**And** `proxy.ts` redirects unauthenticated users from `/admin/*` to `/login`

### Story 3.2: Build Admin Dashboard with Stats

As an admin,
I want to see key metrics on the dashboard (published count, queue count, failed count, today's views),
So that I have an overview of the platform's status.

**Acceptance Criteria:**

**Given** I am logged in as admin
**When** I navigate to `/admin`
**Then** I see stat cards: Total Published, In Queue, Failed, Views Today
**And** a "Recent Roasts" table showing the latest 10 roasts with: site name, score, category, status, actions
**And** stats are fetched from the database via Server Components
**And** the page uses the admin sidebar layout from Epic 1

### Story 3.3: Build Analytics Page

As an admin,
I want to view analytics for published roasts (view counts, trending posts),
So that I can understand content performance.

**Acceptance Criteria:**

**Given** I navigate to `/admin/analytics`
**When** the page loads
**Then** I see: total published posts, total views, average score across all roasts
**And** a table of top 20 posts by view count (title, score, views, published date)
**And** pipeline statistics: total published, queued, failed, success rate percentage

### Story 3.4: Build Health Check Dashboard

As an admin,
I want to see integration health status (DB, R2, CLI availability),
So that I know if any service is down.

**Acceptance Criteria:**

**Given** I navigate to `/admin/health`
**When** the page loads
**Then** I see green/red status indicators for: PostgreSQL connection, Cloudflare R2 connectivity, Lemon Squeezy webhook endpoint, Resend API status
**And** each check shows last checked timestamp
**And** a "Refresh" button re-runs all health checks

---

## Epic 4: Content Generation Pipeline

**Goal:** Build the complete content generation pipeline: enter domain → Playwright screenshots → R2 upload → Claude Code CLI analysis → structured JSON → PostgreSQL insert → ISR revalidation. After this epic, admin can generate roasts from the dashboard.

### Story 4.1: Build Screenshot Capture Service

As an admin,
I want the system to capture full-page and section screenshots at desktop and mobile viewports,
So that roasts have visual evidence for each critique.

**Acceptance Criteria:**

**Given** a valid domain URL
**When** the screenshot service runs
**Then** it captures a full-page screenshot at 1440x900 (desktop) and 375x812 (mobile)
**And** screenshots are saved as WebP format to a local temp directory
**And** the service handles timeouts (30 second page load limit)
**And** the service uses a standard Chrome user agent
**And** errors are caught and logged without crashing the process

### Story 4.2: Implement R2 Upload Service

As an admin,
I want screenshots uploaded to Cloudflare R2 with public URLs stored in the database,
So that images are served from a CDN with zero egress fees.

**Acceptance Criteria:**

**Given** screenshots exist in a local temp directory
**When** the R2 upload service runs
**Then** each screenshot is uploaded to R2 with key `screenshots/{post_id}/{section}_{viewport}.webp`
**And** the public URL is returned and stored
**And** the local temp file is deleted after successful upload
**And** if R2 upload fails, the local file is retained and the upload is marked for retry
**And** `src/lib/r2.ts` exports upload, delete, and getPublicUrl functions

### Story 4.3: Build Generation Worker Script

As an admin,
I want to trigger roast generation for a domain via Claude Code CLI,
So that I get structured roast content from AI analysis.

**Acceptance Criteria:**

**Given** a domain URL and captured screenshots
**When** the generation worker invokes Claude Code CLI
**Then** it passes a structured prompt with screenshot URLs and site metadata
**And** the CLI returns JSON matching the RoastOutputSchema (score, severity, siteType, sections, pros, cons, suggestions)
**And** the output is validated against the Zod schema before storage
**And** invalid outputs are rejected with a descriptive error
**And** the worker handles CLI timeouts and rate limits gracefully
**And** the script is at `scripts/generate-roast.ts`

### Story 4.4: Implement Queue Processing System

As an admin,
I want a queue system that processes pending roast generation jobs sequentially,
So that I can queue multiple domains and they're processed automatically.

**Acceptance Criteria:**

**Given** items exist in the queue table with status "pending"
**When** the queue processor runs (`scripts/process-queue.ts`)
**Then** it picks the highest-priority pending item (ordered by priority DESC, created_at ASC)
**And** updates status through: pending → screenshotting → analyzing → generating → complete
**And** on failure, status is set to "failed" with error message, retry_count incremented
**And** max 1 concurrent generation (configurable)
**And** the processor runs in a loop with configurable delay between jobs

### Story 4.5: Connect Generation to Admin Dashboard

As an admin,
I want to enter a domain URL on the dashboard and trigger roast generation,
So that I can generate roasts without using the command line.

**Acceptance Criteria:**

**Given** I am on `/admin/new`
**When** I enter a domain URL (e.g., "notion.so") and click "Generate"
**Then** a new queue item is created with status "pending"
**And** I see a StatusIndicator showing generation progress
**And** the DomainInput validates the URL format (strips protocol, validates domain)
**When** generation completes
**Then** the roast appears in the "Published" tab as a draft
**And** I can click to preview or edit before publishing

### Story 4.6: Implement Auto-Publish and Category-Aware Scoring

As an admin,
I want roasts above a quality threshold to publish automatically, and scoring to adapt by site type,
So that the review bottleneck is eliminated for high-quality roasts.

**Acceptance Criteria:**

**Given** a roast is generated
**When** the score meets or exceeds the auto-publish threshold (configurable in settings, default: disabled)
**Then** the roast is automatically published without manual review
**And** the scoring prompt adapts criteria based on detected site type (SaaS prioritizes CTA/conversion, Portfolio prioritizes visual impact, etc.)
**And** the NSFW screening check runs on screenshots before any publish (auto or manual)
**And** the admin can change the auto-publish threshold from the Settings page

---

## Epic 5: Admin Content Management

**Goal:** Build complete CRUD for roast posts — edit, preview, publish, unpublish, delete, category management. After this epic, admin can fully manage content lifecycle.

### Story 5.1: Build Roast Post Editor

As an admin,
I want to edit any field of a roast post inline,
So that I can refine AI-generated content before publishing.

**Acceptance Criteria:**

**Given** I navigate to `/admin/posts/[id]/edit`
**When** the page loads
**Then** I see all editable fields: title/site name, score, severity, overall summary, section content, pros, cons, suggestions
**And** each field is editable inline
**And** changes auto-save on blur with visual confirmation
**And** I can reorder sections via drag-and-drop or up/down buttons
**And** a "Preview" button opens the roast as it would appear publicly

### Story 5.2: Implement Publish/Unpublish/Delete Actions

As an admin,
I want to publish, unpublish, and delete roast posts,
So that I control what's visible on the public site.

**Acceptance Criteria:**

**Given** I am viewing a draft roast
**When** I click "Publish"
**Then** the post status changes to "published", `published_at` is set, and ISR revalidation triggers for gallery and the new post page
**When** I click "Unpublish" on a published post
**Then** the post status changes to "draft" and the public page returns 404
**When** I click "Delete"
**Then** a confirmation dialog appears, and on confirm the post and all associated screenshots (DB records + R2 files) are deleted
**And** all actions show toast notifications for success/failure

### Story 5.3: Build Published Posts Management Table

As an admin,
I want to see all posts with status, score, category, views, and actions,
So that I can manage the full content catalog.

**Acceptance Criteria:**

**Given** I navigate to `/admin/published`
**When** the page loads
**Then** I see a table with columns: Title/Site, Score, Category, Status (draft/published/failed), Views, Date, Actions (edit/publish/unpublish/delete)
**And** the table is sortable by any column
**And** I can filter by status (all/draft/published/failed)
**And** category can be changed inline via dropdown

---

## Epic 6: Content Seeding & Bulk Operations

**Goal:** Build gallery scrapers and bulk import tools to seed the platform with 500+ sites from saaslandingpage.com, landingfolio.com, and lapa.ninja. After this epic, admin can bulk-import and batch-generate.

### Story 6.1: Build Gallery Scraper for External Sources

As an admin,
I want to import site URLs, names, and categories from gallery sites,
So that I have hundreds of sites ready to roast at launch.

**Acceptance Criteria:**

**Given** I navigate to `/admin/seed`
**When** I select a source (saaslandingpage.com, landingfolio.com, or lapa.ninja) and click "Import"
**Then** the scraper extracts site entries: name, URL, category
**And** progress is displayed ("Importing... 45 sites found")
**And** scraped data is sanitized before storage (XSS prevention)
**And** rate limiting is enforced (1 request/second per source)
**And** the scraper handles blocked requests gracefully with error reporting
**And** imported sites appear in a review list before being queued

### Story 6.2: Implement Bulk URL Import and Deduplication

As an admin,
I want to paste a list of URLs to add to the generation queue,
So that I can quickly queue many sites at once.

**Acceptance Criteria:**

**Given** I navigate to `/admin/seed` or `/admin/queue`
**When** I paste a list of URLs (one per line) into the BulkUrlInput textarea
**Then** the system detects and counts URLs ("23 URLs detected")
**And** duplicates against existing posts and queue items are flagged
**And** dead links are detected and flagged (HTTP HEAD check)
**When** I click "Queue All"
**Then** non-duplicate, live URLs are added to the queue with status "pending"
**And** I see a summary: "18 queued, 3 duplicates removed, 2 dead links skipped"

### Story 6.3: Build Queue Management Interface

As an admin,
I want to view, reorder, remove, and retry items in the generation queue,
So that I can control the content pipeline.

**Acceptance Criteria:**

**Given** I navigate to `/admin/queue`
**When** the page loads
**Then** I see a QueueTable with columns: Domain, Status, Category, Source, Retry Count, Actions
**And** I can remove items from the queue
**And** I can retry failed items (resets status to "pending", increments retry_count)
**And** I can trigger batch generation ("Process Queue" button starts the queue processor)
**And** status updates reflect in real-time (or on page refresh)

---

## Epic 7: User Auth & Subscriptions

**Goal:** Implement user registration, better-auth, Lemon Squeezy subscriptions, and Resend transactional emails. After this epic, visitors can register, subscribe to pro, and receive emails.

### Story 7.1: Implement User Registration and Login

As a visitor,
I want to create an account with email and password,
So that I can access premium features.

**Acceptance Criteria:**

**Given** I navigate to `/register`
**When** I enter email and password and submit
**Then** a user record is created in the users table via better-auth
**And** a welcome email is sent via Resend with a React Email template
**And** I am redirected to `/login`
**When** I log in with valid credentials
**Then** a session is created and I'm redirected to the homepage
**And** the navigation shows my account status instead of "Sign Up"
**And** password is hashed with bcrypt/argon2
**And** CSRF protection is active on all auth forms

### Story 7.2: Implement Password Reset Flow

As a registered user,
I want to reset my password via email,
So that I can recover my account.

**Acceptance Criteria:**

**Given** I click "Forgot Password" on the login page
**When** I enter my email and submit
**Then** a password reset email is sent via Resend with a React Email template containing a secure reset link
**When** I click the reset link and enter a new password
**Then** my password is updated and I can log in with the new password
**And** the reset link expires after 1 hour
**And** used reset links cannot be reused

### Story 7.3: Integrate Lemon Squeezy Subscriptions

As a registered user,
I want to subscribe to the Pro plan,
So that I can access premium features.

**Acceptance Criteria:**

**Given** I navigate to `/pricing`
**When** I click "Subscribe to Pro"
**Then** the Lemon Squeezy checkout overlay opens
**When** payment completes successfully
**Then** a webhook fires to `/api/webhooks/lemonsqueezy`
**And** webhook signature is verified
**And** user's `subscription_status` is updated to "pro" in the database
**And** `lemon_squeezy_customer_id` and `lemon_squeezy_subscription_id` are stored
**And** subscription status changes (cancelled, payment_failed) are handled via webhooks
**And** Pro subscribers see a "Pro" badge and can access gated features

---

## Epic 8: Takedown & Polish

**Goal:** Implement takedown request workflow, run accessibility audit, add final polish. After this epic, the platform is production-ready.

### Story 8.1: Implement Takedown Request Workflow

As a site owner,
I want to request removal of my site's roast,
So that I can exercise my right to request content removal.

**Acceptance Criteria:**

**Given** I am viewing a roast post
**When** I click a "Request Takedown" link in the footer
**Then** I see a form asking for: my name, email, site URL, reason for takedown
**When** I submit the form
**Then** the admin receives an email notification via Resend
**And** the request is stored in the database
**And** the admin can approve (unpublish) or deny the request from the dashboard

### Story 8.2: Accessibility Audit and Final Polish

As a visitor,
I want the site to meet WCAG 2.1 AA standards,
So that the content is accessible to all users.

**Acceptance Criteria:**

**Given** the complete application
**When** I run a Lighthouse accessibility audit on all public pages
**Then** the score is > 90
**And** all images have descriptive alt text
**And** keyboard navigation works through gallery, filters, and roast posts
**And** focus rings are visible on all interactive elements
**And** color contrast meets 4.5:1 minimum on all text
**And** `prefers-reduced-motion` disables carousel animations
**And** screen reader announces gallery cards correctly

### Story 8.3: E2E and Unit Test Suite

As a developer,
I want comprehensive test coverage,
So that regressions are caught before deployment.

**Acceptance Criteria:**

**Given** the complete application
**When** I run `npm run test`
**Then** unit tests pass for: score-to-severity mapping, slug generation, Zod schema validation, URL parsing utilities
**When** I run `npm run test:e2e`
**Then** E2E tests pass for: gallery browsing, roast post reading, admin login, create/edit/publish roast, search and filter, category navigation
**And** tests use a separate Docker PostgreSQL container
**And** Vitest config and Playwright config are properly set up
**And** CI-compatible (can run in Docker)

---

## Validation Summary

### FR Coverage Check

| FR | Story | Status |
|----|-------|--------|
| FR1-FR5 | 2.1, 2.2 | Covered |
| FR6-FR11 | 2.3 | Covered |
| FR12 | 2.4 | Covered |
| FR13-FR16 | 2.5, 2.6 | Covered |
| FR17-FR22 | 4.1-4.5 | Covered |
| FR23-FR27 | 5.1, 5.2, 5.3 | Covered |
| FR28 | 3.2, 5.3 | Covered |
| FR29 | 6.1 | Covered |
| FR30-FR34 | 6.2, 6.3 | Covered |
| FR35 | 3.1 | Covered |
| FR36-FR38 | 7.1, 7.2 | Covered |
| FR39-FR41 | 7.3 | Covered |
| FR42-FR43 | 3.2, 3.3 | Covered |
| FR44-FR46 | 4.6 | Covered |
| FR47 | 2.3 | Covered |
| FR48 | 8.1 | Covered |
| FR49 | 3.4 | Covered |

**All 49 FRs covered. Zero gaps.**

### Dependency Validation

- Epic 1 → standalone (foundation)
- Epic 2 → depends on Epic 1 (layout, DB)
- Epic 3 → depends on Epic 1 (layout, DB)
- Epic 4 → depends on Epic 1 (DB, R2) + Epic 3 (admin auth)
- Epic 5 → depends on Epic 3 (admin auth) + Epic 4 (generated content exists)
- Epic 6 → depends on Epic 3 (admin auth) + Epic 4 (queue system)
- Epic 7 → depends on Epic 1 (DB, layout)
- Epic 8 → depends on all previous epics

No circular dependencies. Each epic is completable in sequence.
