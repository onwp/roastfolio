import { Header } from "@/components/shared/header";
import { Footer } from "@/components/shared/footer";
import { ScoreBadge } from "@/components/roast/score-badge";
import { SeverityBadge } from "@/components/roast/severity-badge";
import { getPublishedPosts } from "@/db/queries/posts";
import { CATEGORIES, type SiteType, type Severity } from "@/lib/constants";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";

export function generateStaticParams() {
  return CATEGORIES.filter((c) => c.slug !== "all").map((c) => ({
    category: c.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}): Promise<Metadata> {
  const { category } = await params;
  const cat = CATEGORIES.find((c) => c.slug === category);
  if (!cat) return { title: "Category Not Found" };

  return {
    title: `${cat.name} Design Roasts`,
    description: `Brutally honest design roasts of ${cat.name.toLowerCase()} websites. Scored 0-100 with section-by-section analysis.`,
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;

  const cat = CATEGORIES.find((c) => c.slug === category);
  if (!cat) notFound();

  let roasts: Awaited<ReturnType<typeof getPublishedPosts>> = [];
  try {
    roasts = await getPublishedPosts({ category: category as SiteType });
  } catch {
    roasts = [];
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header />

      <main className="flex-1">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
          <h1 className="text-2xl font-bold mb-6">{cat.name} Roasts</h1>

          {roasts.length === 0 ? (
            <div className="text-center text-sm text-muted-foreground py-12">
              No {cat.name.toLowerCase()} roasts yet. Check back soon.
            </div>
          ) : (
            <div className="space-y-4">
              {roasts.map((roast) => (
                <Link
                  key={roast.id}
                  href={`/roast/${roast.slug}`}
                  aria-label={`View roast of ${roast.siteName}, score ${roast.score}`}
                  className="flex flex-col sm:flex-row gap-4 sm:gap-6 rounded-lg border border-border bg-card p-4 hover:border-accent/30 transition-colors"
                >
                  <div className="flex flex-row sm:flex-col items-center gap-3 shrink-0 w-full sm:w-32">
                    <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center text-xs font-bold text-muted-foreground">
                      {roast.siteName?.[0] ?? "?"}
                    </div>
                    <div className="text-center">
                      <div className="font-semibold text-sm">{roast.siteName}</div>
                      <div className="text-xs text-muted-foreground">{roast.siteUrl}</div>
                    </div>
                    <ScoreBadge score={roast.score} size="md" />
                    <SeverityBadge severity={roast.severity as Severity} />
                  </div>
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
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
