---
stepsCompleted: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14]
inputDocuments:
  - prd.md
---

# UX Design Specification - RoastFolio

**Author:** Admin
**Date:** 2026-03-18

---

## Executive Summary

### Project Vision

RoastFolio (roastfol.io) is a design critique entertainment platform — a public gallery of AI-generated, section-by-section website design roasts. Inspired by screensdesign.com's layout but with an entirely different purpose: brutal, funny, constructive design criticism at scale.

### Target Users

| User Type | Context | Device | Frequency |
|-----------|---------|--------|-----------|
| **Design-curious developers** | Scrolling X/Twitter, lunch break, late-night browsing | Mobile 60%, Desktop 40% | Weekly returnee |
| **Founders checking their ego** | Got linked from social, nervous click | Mobile 70%, Desktop 30% | Occasional, high engagement |
| **Design community (X/LinkedIn)** | Sharing/discussing roasts socially | Mobile 80%, Desktop 20% | Drive-by via social links |
| **Admin (Admin)** | Dashboard for content generation, review, publish | Desktop 95% | Daily |

### Key Design Challenges

1. **Screenshot-heavy content**: Each roast has 10-15 screenshots. Must load fast, scroll smoothly, and not overwhelm the reader.
2. **Balancing entertainment and education**: The UI must feel fun/irreverent but the content must read as credible analysis.
3. **Gallery density vs. readability**: Screensdesign-style card grid needs to show enough info (score, category, thumbnail) without cluttering.
4. **Mobile roast reading**: Long-form critique with interleaved screenshots on mobile screens is the hardest layout challenge.

### Design Opportunities

1. **Score as brand identity**: The Roast Score badge can become an iconic, instantly recognizable visual element — like Rotten Tomatoes' tomatometer.
2. **Scroll-driven narrative**: Section-by-section roasts create a natural reading rhythm — screenshot → critique → screenshot → critique.
3. **Dark mode as default**: Design critique content looks best against a dark canvas — screenshots pop, text is crisp, matches the "roasting" theme.

---

## Core User Experience

### Defining Experience

**"Scroll through a roast and realize your own site has the same problem."**

RoastFolio's defining experience is the moment a reader sees a design flaw called out — with screenshot evidence and sharp prose — and recognizes the same pattern on their own site. This is the "aha" that drives shares, bookmarks, and return visits.

The core loop: **Browse gallery → Click roast → Scroll through sections → Hit a moment of recognition → Share or apply the insight.**

### Platform Strategy

- **Web-first, mobile-optimized**: Primary platform is web (Next.js 16). No native app needed.
- **Touch-first public pages**: Swipeable carousels, tap-friendly cards, scroll-native reading experience.
- **Mouse/keyboard admin dashboard**: Efficient bulk operations, keyboard shortcuts for review workflow.
- **No offline needed**: Content is consumed online. No PWA requirements.

### Effortless Interactions

| Interaction | Should Feel Like |
|------------|-----------------|
| Browsing the gallery | Scrolling Instagram — visual, fast, no friction |
| Reading a roast | Reading a great blog post — paced, visual, can't stop |
| Filtering by category | One tap, instant results — no page reload |
| Sharing a roast | Copy link, auto-generated preview image — zero effort |
| Admin: reviewing a roast | Skimming a document — approve in 30 seconds or edit inline |

### Critical Success Moments

1. **First gallery load**: User sees a wall of roasted sites with scores and thumbnails. Instant understanding of what this site is.
2. **First section read**: The hero section critique has a screenshot next to sharp prose. User thinks "this is accurate."
3. **The recognition moment**: A design flaw matches something on the reader's own site. They screenshot or share.
4. **Social click-through**: Someone clicks an OG image on X, lands on the roast, and the page loads instantly with the score right there.

### Experience Principles

1. **Content is the hero**: UI stays minimal and dark; screenshots and text dominate. No UI chrome competes with the roast.
2. **Scores drive behavior**: The 0-100 score is always visible — in cards, in headers, in OG images. It's the hook.
3. **Evidence-based critique**: Every critique point has a screenshot beside it. No unsupported claims.
4. **Opinionated but fair**: Severity badges and balanced pros/cons signal the tone before reading.

---

## Desired Emotional Response

### Primary Emotional Goals

- **Entertained**: The roasting tone should make readers smirk, laugh, or wince. Design critique as entertainment.
- **Informed**: After reading a roast, users should feel like they learned something actionable about design.
- **Validated (or alarmed)**: Founders/designers should feel either "we're doing better than this" or "oh no, we need to fix this."

### Emotional Journey Mapping

| Stage | Desired Emotion | Design Approach |
|-------|----------------|----------------|
| Gallery browse | Curiosity + anticipation | Visible scores, provocative thumbnails, severity badges |
| Click into roast | Eagerness | Fast load, score prominently displayed, section preview |
| Reading sections | Engagement + amusement | Screenshot evidence, witty prose, rhythmic layout |
| Pros section | Fairness + balance | Green checkmarks, genuine praise, builds trust |
| Improvement suggestions | Empowerment | Actionable bullets, specific recommendations |
| Share moment | Pride or schadenfreude | One-click share, compelling OG preview |

### Micro-Emotions

- **Confidence** (not confusion): Navigation is obvious. Category filters are visible. No learning curve.
- **Trust** (not skepticism): AI disclosure is transparent. Critiques cite objective standards. Pros balance cons.
- **Delight** (not boredom): Severity badges are fun ("Absolute Inferno"), score presentation has personality.

### Emotional Design Principles

1. **Dark UI + bright scores = drama**: Dark backgrounds make screenshots and score badges pop visually.
2. **Witty microcopy**: Loading states, empty states, and CTAs should have personality ("No sites escaped the roast today").
3. **Progressive revelation**: Don't show everything at once. Let users scroll into discovery.

---

## UX Pattern Analysis & Inspiration

### Inspiring Products Analysis

| Product | What They Nail | Transferable Pattern |
|---------|---------------|---------------------|
| **screensdesign.com** | Horizontal screenshot carousels, left sidebar with metadata, clean gallery grid | Card layout, carousel interaction, metadata sidebar |
| **Rotten Tomatoes** | Score as brand identity, tomatometer is iconic, critics vs audience split | Score badge design, severity system, consensus indicator |
| **Dribbble** | Visual-first gallery, hover-to-reveal info, category filtering | Card hover states, filter chips, infinite scroll |
| **The Pudding** | Data-driven storytelling, scroll-driven narratives, evidence alongside argument | Section-by-section reading, screenshot evidence, visual rhythm |
| **Product Hunt** | Category pills, upvote mechanic, clean card with key info density | Tag system, trending indicators, info density |

### Transferable UX Patterns

**Navigation**: Category filter bar (horizontal pills, sticky on scroll) + search input — borrowed from Product Hunt/Dribbble.

**Content cards**: Left metadata sidebar (site name, score, category) + right screenshot carousel — directly from screensdesign.com layout.

**Score presentation**: Large circular badge with color-coded score (red < 40, yellow 40-69, green 70+) — inspired by Rotten Tomatoes tomatometer.

**Reading experience**: Alternating screenshot + critique blocks, scroll-driven progression — inspired by The Pudding's data storytelling.

### Anti-Patterns to Avoid

- **Wall of text without visuals**: Every critique point needs a screenshot or visual evidence beside it.
- **Generic AI tone**: No "In conclusion..." or "It's important to note..." — the voice must be sharp and specific.
- **Overwhelming filter UI**: Don't build a complex faceted search. Category pills + search bar is sufficient.
- **Slow image loading**: Skeleton loaders for screenshots. Lazy loading. WebP/AVIF. No visible layout shift.

### Design Inspiration Strategy

**Adopt**: screensdesign.com's card grid layout + horizontal carousel. Rotten Tomatoes' score badge as identity.

**Adapt**: The Pudding's scroll storytelling — simplified for shorter-form critique. Product Hunt's category pills — customized for design categories.

**Avoid**: Complex dashboard-style filtering. Infinite configuration. Any pattern that slows the path from gallery → roast.

---

## Design System Foundation

### Design System Choice

**Tailwind CSS + shadcn/ui** — themeable component system with full customization control.

### Rationale for Selection

- **Solo developer**: shadcn/ui provides copy-paste components that are fully customizable — no library lock-in.
- **Dark mode default**: Tailwind's dark mode utilities + shadcn's CSS variable theming makes dark-first design trivial.
- **Next.js 16 native**: shadcn/ui is designed for App Router. Server Components work out of the box.
- **Brand flexibility**: Every component is source code in the project. Full control over the roasting personality.
- **Accessibility built-in**: Radix UI primitives (underlying shadcn) provide WCAG-compliant keyboard navigation and ARIA.

### Implementation Approach

- Initialize shadcn/ui with dark theme default
- Customize CSS variables for RoastFolio brand colors (fire reds, score greens, dark zinc backgrounds)
- Use Geist Sans for UI text, Geist Mono for scores/metrics/code
- Custom components: RoastScoreBadge, ScreenshotCarousel, SeverityBadge, SectionCritique, CategoryPill

### Customization Strategy

- **Base**: shadcn/ui Card, Button, Dialog, Input, Badge, Tabs, Tooltip, DropdownMenu, Sheet, Skeleton
- **Custom**: RoastScoreBadge (circular, color-coded), ScreenshotCarousel (horizontal, swipeable), SeverityBadge ("Mild Burn" / "Medium Roast" / "Absolute Inferno"), SectionCritique (screenshot + prose layout), CategoryPill (filterable)

---

## Visual Design Foundation

### Color System

**Theme: "Midnight Ember"** — Dark base with fire accents.

| Token | Value | Usage |
|-------|-------|-------|
| `--background` | `#0a0a0b` | Page background |
| `--foreground` | `#fafafa` | Primary text |
| `--muted` | `#18181b` | Card backgrounds, panels |
| `--muted-foreground` | `#a1a1aa` | Secondary text |
| `--accent` | `#f97316` | Primary accent (orange/fire) |
| `--accent-foreground` | `#fff` | Text on accent |
| `--destructive` | `#ef4444` | Low scores, errors |
| `--success` | `#22c55e` | High scores, pros |
| `--warning` | `#eab308` | Medium scores |
| `--border` | `#27272a` | Subtle borders |
| `--card` | `#18181b` | Card surfaces |
| `--card-foreground` | `#fafafa` | Card text |

**Score Colors:**
- 0-30: `#ef4444` (red — "Absolute Inferno")
- 31-50: `#f97316` (orange — "Heavy Roast")
- 51-70: `#eab308` (yellow — "Medium Roast")
- 71-85: `#22c55e` (green — "Mild Burn")
- 86-100: `#06b6d4` (cyan — "Barely Singed")

### Typography System

| Element | Font | Weight | Size |
|---------|------|--------|------|
| H1 (page titles) | Geist Sans | 800 | 36px / 2.25rem |
| H2 (section headers) | Geist Sans | 700 | 28px / 1.75rem |
| H3 (subsections) | Geist Sans | 600 | 22px / 1.375rem |
| Body | Geist Sans | 400 | 16px / 1rem |
| Body small | Geist Sans | 400 | 14px / 0.875rem |
| Score display | Geist Mono | 800 | 48px / 3rem |
| Severity badge | Geist Sans | 700 | 12px / 0.75rem (uppercase) |
| Category pill | Geist Sans | 500 | 13px / 0.8125rem |
| Code/metrics | Geist Mono | 400 | 14px / 0.875rem |

### Spacing & Layout Foundation

- **Base unit**: 4px
- **Spacing scale**: 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96
- **Card gap**: 16px (gallery grid), 24px (admin list)
- **Section gap**: 48px (between roast sections)
- **Content max-width**: 1280px (gallery), 800px (roast reading)
- **Grid**: 12-column grid on desktop, single column on mobile
- **Gallery columns**: 1 (< 768px), 1 (768-1024px with sidebar), 1 (> 1024px with sidebar) — single-column card layout like screensdesign, not multi-column masonry

### Accessibility Considerations

- All score badge colors meet 4.5:1 contrast against dark backgrounds
- Focus rings visible on all interactive elements (2px solid accent)
- Screenshot alt text: "Screenshot of [site name] [section name] at [viewport]"
- Skip-to-content link on all pages
- Reduced motion: carousels disable auto-scroll, transitions use `prefers-reduced-motion`

---

## Design Direction Decision

### Chosen Direction

**"Screensdesign Clone with Roasting Personality"** — Clean, dark, content-focused gallery layout matching screensdesign.com's proven information architecture, but with RoastFolio's fire-themed color accents, score badges, and severity system layered on top.

### Design Rationale

- screensdesign.com's layout is already validated for this exact content type (site screenshots + metadata)
- Dark theme matches the "roasting" brand and makes screenshots pop
- The Roast Score badge and severity system add the personality layer that differentiates from a plain gallery
- Minimal UI chrome ensures the critique content is the focus

### Key Layout Decisions

**Gallery page**: Left sidebar (site metadata: name, favicon, score, category, severity) + right content area (horizontal screenshot carousel with critique summary). Full-width on mobile.

**Roast post page**: Full-width reading layout (800px max). Score hero at top → overall summary → section-by-section (screenshot + critique pairs) → pros/cons → improvement suggestions → related roasts.

**Admin dashboard**: Standard sidebar navigation + main content area. Queue table, roast editor, analytics cards.

---

## User Journey Flows

### Flow 1: Public Gallery Browse

```
Landing Page (Gallery)
├── Header: Logo + Search + Category Pills + Sort
├── Filter bar: All | SaaS | E-commerce | Portfolio | Agency | Landing Page
├── Card Grid (single column, screensdesign-style):
│   ├── Card:
│   │   ├── Left: Favicon + Site Name + Score Badge + Category + Severity
│   │   └── Right: Horizontal screenshot carousel (5-8 thumbs)
│   ├── Card: ...
│   └── Infinite scroll / pagination
├── Click card → Roast Post Page
└── Footer: RSS | About | Submit Site
```

### Flow 2: Roast Post Reading

```
Roast Post Page
├── Hero: Site Name + Domain + Score Badge (large) + Severity Badge + Category + Date
├── Full-page screenshot (desktop + mobile toggle)
├── Overall Summary (2-3 paragraph roast intro)
├── Section-by-Section Analysis (repeating):
│   ├── Section Header (e.g., "Hero Section")
│   ├── Screenshot (desktop, with mobile toggle)
│   ├── Critique prose (2-4 paragraphs)
│   └── Section score (mini badge)
├── Pros (green checkmarks)
├── Cons (red X marks)
├── Improvement Suggestions (numbered list)
├── AI Disclosure ("This analysis was generated by AI...")
├── Share buttons (X, LinkedIn, Copy Link)
├── Related Roasts (3-4 cards)
└── Footer
```

### Flow 3: Admin Content Generation

```
Admin Dashboard
├── Sidebar: Dashboard | New Roast | Queue | Published | Seed | Analytics | Settings
├── New Roast:
│   ├── Domain input field + "Generate" button
│   ├── Status indicator (progress steps)
│   └── Preview when complete → Edit → Publish
├── Queue:
│   ├── Table: Domain | Status | Category | Actions (retry/remove)
│   ├── Bulk URL paste (textarea + "Queue All" button)
│   └── Batch generation trigger
├── Published:
│   ├── Table: Title | Score | Category | Views | Date | Actions (edit/unpublish/delete)
│   └── Quick-publish from draft list
└── Seed:
    ├── Source URL input (gallery site URL)
    ├── Import progress
    └── Review imported sites before queuing
```

### Flow 4: User Registration & Subscription

```
Registration Flow
├── Sign Up (email + password via better-auth)
├── Verification email (Resend + React Email)
├── Dashboard: Account settings + Subscription status
├── Upgrade to Pro → Lemon Squeezy checkout overlay
└── Pro features unlocked (detailed reports, priority requests)
```

---

## Component Strategy

### Design System Components (shadcn/ui)

| Component | Usage | Customization |
|-----------|-------|---------------|
| Card | Gallery cards, admin cards, stat cards | Dark background, subtle border, hover glow |
| Button | CTAs, actions, filters | Fire accent on primary, ghost for secondary |
| Input | Search, domain entry, bulk paste | Dark input with muted border |
| Badge | Categories, severity, status | Color-coded per type |
| Dialog | Confirm delete, preview, settings | Dark overlay |
| Tabs | Desktop/mobile screenshot toggle | Minimal underline style |
| Skeleton | Image loading, content loading | Dark pulse animation |
| DropdownMenu | Sort options, bulk actions | Dark popover |
| Sheet | Mobile navigation, filters | Dark slide-in |
| Tooltip | Score explanation, help text | Dark with accent border |

### Custom Components

| Component | Description | Key Props |
|-----------|-------------|-----------|
| `RoastScoreBadge` | Circular badge with 0-100 score, color-coded | `score`, `size` (sm/md/lg) |
| `SeverityBadge` | "Mild Burn" / "Medium Roast" / "Absolute Inferno" label | `severity`, `variant` |
| `ScreenshotCarousel` | Horizontal scrollable screenshots, swipeable on mobile | `screenshots[]`, `viewport` |
| `SectionCritique` | Screenshot + critique prose layout | `section`, `screenshot`, `content` |
| `CategoryPill` | Filterable category tag | `category`, `active`, `onClick` |
| `ScoreHero` | Large score display for roast post header | `score`, `severity`, `siteName` |
| `ProConsList` | Green checks / red X list | `items[]`, `type` (pro/con) |
| `ImprovementSuggestions` | Numbered actionable suggestions | `suggestions[]` |
| `QueueTable` | Admin queue management with bulk actions | `items[]`, `onAction` |
| `DomainInput` | Domain entry with validation + generate trigger | `onSubmit`, `loading` |
| `StatusIndicator` | Generation progress steps | `status`, `steps[]` |

---

## UX Consistency Patterns

### Navigation

- **Public**: Sticky top header with logo (left), search (center), category pills (scrollable), sort dropdown (right). Mobile: hamburger → Sheet with categories.
- **Admin**: Fixed left sidebar (240px) with icon + label nav items. Collapsible on smaller screens.

### Loading States

- **Gallery cards**: Skeleton cards with pulsing dark rectangles (3 skeletons visible)
- **Screenshots**: Skeleton image placeholder → fade-in on load
- **Roast generation**: Multi-step progress indicator ("Screenshotting → Analyzing → Generating → Complete")
- **Search**: Inline skeleton results below search input

### Empty States

- **No results**: "No roasts match your filter. Try a different category or clear filters." + illustration
- **Empty queue**: "Queue is empty. Enter a domain above to start roasting." + fire emoji illustration
- **No published posts**: "No roasts published yet. Generate your first roast to get started."

### Error States

- **Generation failed**: Red status in queue with retry button. "Screenshot capture failed for [domain]. Retry?"
- **Dead link detected**: Warning badge on imported URL. "This site appears to be down. Remove from queue?"
- **Network error**: Toast notification: "Connection lost. Your work is saved locally."

### Feedback Patterns

- **Publish success**: Green toast: "Roast for [site] published! View it →"
- **Bulk import**: Progress bar with count: "Importing 50 URLs... 23/50 complete"
- **Generation complete**: Dashboard notification badge + list update

### Button Hierarchy

- **Primary**: Solid accent (orange) — "Publish", "Generate", "Queue All"
- **Secondary**: Ghost/outline — "Edit", "Preview", "Cancel"
- **Destructive**: Red outline — "Delete", "Unpublish"
- **Icon-only**: Ghost with icon — filter toggles, sort, close

### Form Patterns

- **Domain input**: Single field with URL validation. Placeholder: "enter a domain (e.g., notion.so)". Auto-strips protocol.
- **Bulk URL paste**: Textarea with line count. Accepts one URL per line. Shows count: "23 URLs detected."
- **Inline edit**: Click-to-edit on roast fields. Auto-save on blur. Visual confirmation.

---

## Responsive Design & Accessibility

### Breakpoint Strategy

| Breakpoint | Width | Layout Changes |
|-----------|-------|---------------|
| Mobile | < 768px | Single column, stacked cards, sheet navigation, full-width screenshots |
| Tablet | 768-1024px | Single column with sidebar collapsed, swipeable carousels |
| Desktop | > 1024px | Full layout — sidebar + content, horizontal carousels, hover states |

### Mobile-Specific Adaptations

- **Gallery cards**: Full-width, stacked vertically. Metadata above, carousel below.
- **Screenshot carousel**: Full-width swipeable. Dot indicators below. Pinch-to-zoom.
- **Roast reading**: Full-width screenshots. Critique text below each screenshot (not beside).
- **Category filters**: Horizontal scroll pills. Active filter sticky at top.
- **Admin**: Not mobile-optimized. Show "Use desktop for admin" message on mobile.

### Desktop-Specific Features

- **Hover states**: Gallery cards show score badge animation on hover. Screenshots show "View Roast →" overlay.
- **Keyboard navigation**: Arrow keys navigate gallery. Enter opens roast. Escape closes dialogs.
- **Scroll behavior**: Smooth scroll between sections. Sticky section headers in roast post.

### Accessibility Requirements

- **WCAG 2.1 AA** compliance for all public pages
- **Color**: All text meets 4.5:1 contrast. Score colors tested against dark backgrounds. Never rely on color alone — severity badges have text labels.
- **Keyboard**: Full keyboard navigation. Tab order follows visual order. Focus trapping in dialogs.
- **Screen readers**: Gallery cards announce: "[Site name], Roast Score [score], [severity], [category]". Screenshots have descriptive alt text.
- **Motion**: `prefers-reduced-motion` disables carousel auto-scroll and transitions. Score badge animations replaced with static display.
- **Touch targets**: Minimum 44x44px for all interactive elements on mobile.
- **Language**: `lang="en"` on HTML element. AI disclosure is always text, not image.

---

## Page Layout Specifications

### Homepage / Gallery

```
┌─────────────────────────────────────────────────┐
│ [Logo]     [Search...      ]  [Filters] [Sort▾] │
├─────────────────────────────────────────────────┤
│ [All] [SaaS] [E-commerce] [Portfolio] [Agency]  │
├──────────┬──────────────────────────────────────┤
│ ◉ Notion │ [scr1] [scr2] [scr3] [scr4] [scr5]→│
│ Score: 41│                                      │
│ 🔥 Inferno│                                     │
│ SaaS     │                                      │
├──────────┼──────────────────────────────────────┤
│ ◉ Linear │ [scr1] [scr2] [scr3] [scr4] [scr5]→│
│ Score: 67│                                      │
│ 🟡 Medium│                                      │
│ SaaS     │                                      │
├──────────┴──────────────────────────────────────┤
│ [Load more...]                                  │
├─────────────────────────────────────────────────┤
│ Footer: RSS | About | Submit Site | © RoastFolio│
└─────────────────────────────────────────────────┘
```

### Roast Post Page

```
┌─────────────────────────────────────────────────┐
│ [← Back to Gallery]              [Share] [RSS]  │
├─────────────────────────────────────────────────┤
│           notion.so                             │
│         ┌───────┐                               │
│         │  41   │  "Absolute Inferno"           │
│         └───────┘                               │
│         SaaS · Published Mar 18, 2026           │
├─────────────────────────────────────────────────┤
│ [Desktop📱] [Mobile📱]                           │
│ ┌───────────────────────────────────────────┐   │
│ │        Full-page screenshot               │   │
│ └───────────────────────────────────────────┘   │
├─────────────────────────────────────────────────┤
│ ## Overall Summary                              │
│ "Notion's landing page is a masterclass in..."  │
├─────────────────────────────────────────────────┤
│ ## Hero Section  [Score: 35]                    │
│ ┌─────────────────────┐                         │
│ │  Hero screenshot    │                         │
│ └─────────────────────┘                         │
│ "Your hero headline is fighting 4 competing..." │
├─────────────────────────────────────────────────┤
│ ## Navigation  [Score: 52]                      │
│ ┌─────────────────────┐                         │
│ │  Nav screenshot     │                         │
│ └─────────────────────┘                         │
│ "A mega-menu this dense belongs in 2015..."     │
├─────────────────────────────────────────────────┤
│ ✅ Pros                 ❌ Cons                  │
│ • Clean color palette   • Vague hero headline   │
│ • Good testimonials     • 12-item mega-menu     │
│ • Fast page load        • No clear CTA          │
├─────────────────────────────────────────────────┤
│ ## Improvement Suggestions                      │
│ 1. Reduce hero CTAs to one                      │
│ 2. Move social proof above the fold             │
│ 3. Simplify navigation to 5 items max           │
├─────────────────────────────────────────────────┤
│ 🤖 AI Disclosure                                │
│ "This analysis was generated by AI..."          │
├─────────────────────────────────────────────────┤
│ ## Related Roasts                               │
│ [Card] [Card] [Card]                            │
└─────────────────────────────────────────────────┘
```

---

## Admin Dashboard Layout

```
┌──────────┬──────────────────────────────────────┐
│ ROAST    │ Dashboard                             │
│ FOLIO    │                                      │
│ ──────── │ ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐│
│ Dashboard│ │ 142  │ │  23  │ │  5   │ │ 2.3K ││
│ New Roast│ │Publi-│ │Queue │ │Failed│ │Views ││
│ Queue    │ │shed  │ │      │ │      │ │Today ││
│ Published│ └──────┘ └──────┘ └──────┘ └──────┘│
│ Seed     │                                      │
│ Analytics│ ## Recent Roasts                      │
│ Settings │ ┌─────────────────────────────────┐  │
│          │ │ notion.so  │ 41 │ SaaS │ Publish│  │
│ ──────── │ │ linear.app │ 67 │ SaaS │ Draft  │  │
│ [Health] │ │ cal.com    │ 72 │ SaaS │ Review │  │
│ 🟢🟢🟢🟢│ └─────────────────────────────────┘  │
└──────────┴──────────────────────────────────────┘
```
