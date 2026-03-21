import { Header } from "@/components/shared/header";
import { Footer } from "@/components/shared/footer";
import { ScoreBadge } from "@/components/roast/score-badge";
import { SeverityBadge } from "@/components/roast/severity-badge";
import { getPublishedPosts } from "@/db/queries/posts";
import Link from "next/link";
import { SITE_TYPES, type SiteType } from "@/lib/constants";
import type { Severity } from "@/lib/constants";
import { isValidSortKey } from "@/db/queries/posts";
import { Suspense } from "react";
import { SortSelect } from "@/components/shared/sort-select";

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{
    category?: string;
    search?: string;
    sort?: string;
  }>;
}) {
  const params = await searchParams;
  const rawCategory = params.category;
  const category = rawCategory && (SITE_TYPES as readonly string[]).includes(rawCategory)
    ? (rawCategory as SiteType)
    : undefined;
  const search = params.search;
  const sort = params.sort && isValidSortKey(params.sort) ? params.sort : "date-desc";

  let roasts: Array<{
    id: string;
    slug: string;
    siteName: string;
    siteUrl: string;
    score: number;
    severity: string;
    siteType: string;
    overallSummary: string;
  }> = [];

  try {
    roasts = await getPublishedPosts({ category, search, sort });
  } catch {
    // DB not connected yet — show sample data
    roasts = SAMPLE_ROASTS;
  }

  if (roasts.length === 0 && !search && !category) {
    roasts = SAMPLE_ROASTS;
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header />

      <main id="main-content" className="flex-1">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
          {/* Sort dropdown */}
          <div className="flex justify-end mb-4">
            <Suspense fallback={<div className="h-8 w-36 animate-pulse rounded-md bg-muted" />}>
              <SortSelect defaultValue={sort} />
            </Suspense>
          </div>

          <div className="space-y-4">
            {roasts.map((roast) => (
              <Link
                key={roast.id}
                href={`/roast/${roast.slug}`}
                aria-label={`View roast of ${roast.siteName}, score ${roast.score}`}
                className="flex flex-col sm:flex-row gap-4 sm:gap-6 rounded-lg border border-border bg-card p-4 hover:border-accent/30 transition-colors group"
              >
                {/* Left sidebar: metadata */}
                <div className="flex flex-row sm:flex-col items-center gap-3 shrink-0 w-full sm:w-32">
                  <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center text-xs font-bold text-muted-foreground">
                    {roast.siteName?.[0] ?? "?"}
                  </div>
                  <div className="text-center">
                    <div className="font-semibold text-sm text-foreground">
                      {roast.siteName}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {roast.siteUrl}
                    </div>
                  </div>
                  <ScoreBadge score={roast.score} size="md" />
                  <SeverityBadge severity={roast.severity as Severity} />
                  <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground capitalize">
                    {roast.siteType}
                  </span>
                </div>

                {/* Right: screenshot skeleton placeholders */}
                <div className="flex-1 flex items-center gap-3 overflow-x-auto">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <div
                      key={i}
                      className="shrink-0 h-48 w-32 rounded-md bg-muted/50 border border-border animate-pulse"
                    >
                      <div className="h-full w-full animate-pulse rounded-md bg-muted/30" />
                    </div>
                  ))}
                </div>
              </Link>
            ))}
          </div>

          {roasts.length === 0 && (
            <div className="mt-8 text-center text-sm text-muted-foreground">
              No roasts found. Try a different search or category.
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}

const SAMPLE_ROASTS = [
  {
    id: "1",
    slug: "notion-landing-page",
    siteName: "Notion",
    siteUrl: "notion.so",
    score: 41,
    severity: "heavy-roast",
    siteType: "saas",
    overallSummary: "Notion's landing page is a masterclass in trying to say everything at once.",
  },
  {
    id: "2",
    slug: "linear-app-design",
    siteName: "Linear",
    siteUrl: "linear.app",
    score: 78,
    severity: "mild-burn",
    siteType: "saas",
    overallSummary: "Linear's landing page is clean, fast, and confident.",
  },
  {
    id: "3",
    slug: "cal-com-landing",
    siteName: "Cal.com",
    siteUrl: "cal.com",
    score: 62,
    severity: "medium-roast",
    siteType: "saas",
    overallSummary: "Cal.com has solid bones but the hero section is fighting itself.",
  },
];
