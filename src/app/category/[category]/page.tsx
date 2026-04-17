import { Header } from "@/components/shared/header";
import { Footer } from "@/components/shared/footer";
import { RoastCard } from "@/components/roast/roast-card";
import { getPublishedPostsWithThumbnails } from "@/db/queries/posts";
import { CATEGORIES, type SiteType, SITE_TYPES } from "@/lib/constants";
import { notFound } from "next/navigation";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export function generateStaticParams() {
  return CATEGORIES.filter((c) => c.slug !== "all").map((c) => ({
    category: c.slug,
  }));
}

function findCategory(slug: string) {
  return CATEGORIES.find((c) => c.slug === slug && c.slug !== "all");
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}): Promise<Metadata> {
  const { category } = await params;
  const cat = findCategory(category);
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
  const cat = findCategory(category);
  if (!cat) notFound();

  const siteType = (SITE_TYPES as readonly string[]).includes(cat.slug)
    ? (cat.slug as SiteType)
    : undefined;
  if (!siteType) notFound();

  const roasts = await getPublishedPostsWithThumbnails({ category: siteType });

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
                <RoastCard key={roast.id} roast={roast} />
              ))}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
