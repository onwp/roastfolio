import { Header } from "@/components/shared/header";
import { Footer } from "@/components/shared/footer";
import { RoastCard } from "@/components/roast/roast-card";
import { SortSelect } from "@/components/shared/sort-select";
import { getPublishedPostsWithThumbnails } from "@/db/queries/posts";
import {
  SITE_TYPES,
  type SiteType,
} from "@/lib/constants";
import {
  isValidSortKey,
  type SortKey,
} from "@/db/queries/posts";
import { Suspense } from "react";

export const dynamic = "force-dynamic";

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
  const category = isSiteType(params.category) ? params.category : undefined;
  const search = params.search?.trim() || undefined;
  const sort: SortKey = isValidSortKey(params.sort) ? params.sort : "date-desc";

  const roasts = await getPublishedPostsWithThumbnails({
    category,
    search,
    sort,
  });

  return (
    <div className="flex min-h-screen flex-col">
      <Header />

      <main id="main-content" className="flex-1">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex justify-end mb-4">
            <Suspense
              fallback={
                <div className="h-8 w-36 animate-pulse rounded-md bg-muted" />
              }
            >
              <SortSelect defaultValue={sort} />
            </Suspense>
          </div>

          {roasts.length === 0 ? (
            <EmptyState search={search} category={category} />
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

function isSiteType(value: string | undefined): value is SiteType {
  return (
    typeof value === "string" &&
    (SITE_TYPES as readonly string[]).includes(value)
  );
}

function EmptyState({
  search,
  category,
}: {
  search?: string;
  category?: SiteType;
}) {
  if (search || category) {
    return (
      <div className="py-16 text-center">
        <p className="text-sm text-muted-foreground">
          No roasts match{" "}
          {search ? (
            <>
              the search <span className="font-mono">&ldquo;{search}&rdquo;</span>
            </>
          ) : (
            <>the {category} category</>
          )}
          .
        </p>
      </div>
    );
  }
  return (
    <div className="py-16 text-center">
      <p className="text-sm text-muted-foreground">
        No roasts published yet. Check back soon.
      </p>
    </div>
  );
}
