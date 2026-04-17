import { db } from "@/db";
import { posts, sections, screenshots } from "@/db/schema";
import { eq, desc, asc, ilike, or, sql, and, inArray } from "drizzle-orm";
import type { SiteType, PostStatus } from "@/lib/constants";
import { escapeLikePattern } from "@/lib/utils";

export type SortKey = "date-desc" | "date-asc" | "score-desc" | "score-asc";

export function isValidSortKey(
  sort: string | undefined | null
): sort is SortKey {
  return (
    !!sort && ["date-desc", "date-asc", "score-desc", "score-asc"].includes(sort)
  );
}

interface ListOptions {
  category?: SiteType;
  search?: string;
  sort?: SortKey;
  limit?: number;
  offset?: number;
}

function buildListQuery({
  category,
  search,
  sort = "date-desc",
  limit = 50,
  offset = 0,
}: ListOptions) {
  const conditions = [eq(posts.status, "published")];

  if (category) conditions.push(eq(posts.siteType, category));

  if (search) {
    const escaped = escapeLikePattern(search);
    const searchPredicate = or(
      ilike(posts.siteName, `%${escaped}%`),
      ilike(posts.siteUrl, `%${escaped}%`),
      ilike(posts.overallSummary, `%${escaped}%`)
    );
    if (searchPredicate) conditions.push(searchPredicate);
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

export async function getPublishedPosts(options: ListOptions = {}) {
  return buildListQuery(options);
}

/**
 * List published posts plus the first few screenshots of each, in a single
 * extra query. Used on gallery pages where each card shows a strip of
 * thumbnails. Screenshots are keyed back to their post and trimmed to a
 * reasonable cap per card to avoid unbounded payloads.
 */
export async function getPublishedPostsWithThumbnails(
  options: ListOptions = {},
  thumbnailsPerPost = 5
) {
  const rows = await buildListQuery(options);
  if (rows.length === 0) return [];

  const postIds = rows.map((r) => r.id);
  const shots = await db
    .select({
      postId: screenshots.postId,
      url: screenshots.r2Url,
      altText: screenshots.altText,
      viewport: screenshots.viewport,
      width: screenshots.width,
      height: screenshots.height,
      displayOrder: screenshots.displayOrder,
    })
    .from(screenshots)
    .where(inArray(screenshots.postId, postIds))
    .orderBy(asc(screenshots.postId), asc(screenshots.displayOrder));

  const byPost = new Map<string, typeof shots>();
  for (const shot of shots) {
    const arr = byPost.get(shot.postId) ?? [];
    if (arr.length < thumbnailsPerPost) arr.push(shot);
    byPost.set(shot.postId, arr);
  }

  return rows.map((post) => ({
    ...post,
    thumbnails: (byPost.get(post.id) ?? []).map((s) => ({
      url: s.url,
      alt: s.altText ?? `${post.siteName} ${s.viewport} screenshot`,
      width: s.width,
      height: s.height,
    })),
  }));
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

export async function getAverageScore() {
  const result = await db
    .select({
      avg: sql<number>`COALESCE(ROUND(AVG(${posts.score})), 0)::int`,
    })
    .from(posts)
    .where(eq(posts.status, "published"));
  return result[0]?.avg ?? 0;
}
