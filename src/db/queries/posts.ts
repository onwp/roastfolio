import { db } from "@/db";
import { posts, sections, screenshots } from "@/db/schema";
import { eq, desc, asc, ilike, or, sql, and } from "drizzle-orm";
import type { SiteType, PostStatus } from "@/lib/constants";
import { escapeLikePattern } from "@/lib/utils";

export async function getPublishedPosts({
  category,
  search,
  sort = "date-desc",
  limit = 50,
  offset = 0,
}: {
  category?: SiteType;
  search?: string;
  sort?: "date-desc" | "date-asc" | "score-desc" | "score-asc";
  limit?: number;
  offset?: number;
} = {}) {
  const conditions = [eq(posts.status, "published")];

  if (category) {
    conditions.push(eq(posts.siteType, category));
  }

  if (search) {
    const escaped = escapeLikePattern(search);
    conditions.push(
      or(
        ilike(posts.siteName, `%${escaped}%`),
        ilike(posts.siteUrl, `%${escaped}%`),
        ilike(posts.overallSummary, `%${escaped}%`)
      )!
    );
  }

  const orderBy = {
    "date-desc": desc(posts.publishedAt),
    "date-asc": asc(posts.publishedAt),
    "score-desc": desc(posts.score),
    "score-asc": asc(posts.score),
  }[sort];

  return db
    .select()
    .from(posts)
    .where(and(...conditions))
    .orderBy(orderBy)
    .limit(limit)
    .offset(offset);
}

export async function getPostBySlug(slug: string) {
  const result = await db
    .select()
    .from(posts)
    .where(and(eq(posts.slug, slug), eq(posts.status, "published")))
    .limit(1);
  return result[0] ?? null;
}

export async function getPostBySlugAdmin(slug: string) {
  const result = await db
    .select()
    .from(posts)
    .where(eq(posts.slug, slug))
    .limit(1);
  return result[0] ?? null;
}

export async function getPostSections(postId: string) {
  return db
    .select()
    .from(sections)
    .where(eq(sections.postId, postId))
    .orderBy(asc(sections.displayOrder));
}

export async function getPostScreenshots(postId: string) {
  return db
    .select()
    .from(screenshots)
    .where(eq(screenshots.postId, postId))
    .orderBy(asc(screenshots.displayOrder));
}

export async function getAllPublishedSlugs() {
  return db
    .select({ slug: posts.slug })
    .from(posts)
    .where(eq(posts.status, "published"));
}

export async function getRelatedPosts(
  currentSlug: string,
  siteType: string,
  limit = 4
) {
  return db
    .select()
    .from(posts)
    .where(
      and(
        eq(posts.status, "published"),
        eq(posts.siteType, siteType),
        sql`${posts.slug} != ${currentSlug}`
      )
    )
    .orderBy(sql`RANDOM()`)
    .limit(limit);
}

export async function incrementViewCount(postId: string) {
  await db
    .update(posts)
    .set({ viewCount: sql`${posts.viewCount} + 1` })
    .where(eq(posts.id, postId));
}

export async function getPostCount(status?: PostStatus) {
  const conditions = status ? [eq(posts.status, status)] : [];
  const result = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(posts)
    .where(conditions.length ? and(...conditions) : undefined);
  return result[0]?.count ?? 0;
}

export async function getTopPostsByViews(limit = 20) {
  return db
    .select()
    .from(posts)
    .where(eq(posts.status, "published"))
    .orderBy(desc(posts.viewCount))
    .limit(limit);
}

export async function getTotalViews() {
  const result = await db
    .select({ total: sql<number>`COALESCE(SUM(${posts.viewCount}), 0)::int` })
    .from(posts)
    .where(eq(posts.status, "published"));
  return result[0]?.total ?? 0;
}

export function isValidSortKey(
  sort: string
): sort is "date-desc" | "date-asc" | "score-desc" | "score-asc" {
  return ["date-desc", "date-asc", "score-desc", "score-asc"].includes(sort);
}

export async function getAverageScore() {
  const result = await db
    .select({
      avg: sql<number>`COALESCE(ROUND(AVG(${posts.score})), 0)::int`,
    })
    .from(posts)
    .where(eq(posts.status, "published"));
  return result[0]?.avg ?? 0;
}
