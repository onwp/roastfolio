import { db } from "@/db";
import { posts, queue } from "@/db/schema";
import { eq, sql, and, gte } from "drizzle-orm";

export async function getDashboardStats() {
  const [publishedCount, queueCount, failedCount, totalViews] =
    await Promise.all([
      db
        .select({ count: sql<number>`count(*)::int` })
        .from(posts)
        .where(eq(posts.status, "published"))
        .then((r) => r[0]?.count ?? 0),
      db
        .select({ count: sql<number>`count(*)::int` })
        .from(queue)
        .where(eq(queue.status, "pending"))
        .then((r) => r[0]?.count ?? 0),
      db
        .select({ count: sql<number>`count(*)::int` })
        .from(queue)
        .where(eq(queue.status, "failed"))
        .then((r) => r[0]?.count ?? 0),
      db
        .select({
          total: sql<number>`COALESCE(SUM(${posts.viewCount}), 0)::int`,
        })
        .from(posts)
        .then((r) => r[0]?.total ?? 0),
    ]);

  return { publishedCount, queueCount, failedCount, totalViews };
}

export async function getPipelineStats() {
  const [total, published, queued, failed] = await Promise.all([
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(posts)
      .then((r) => r[0]?.count ?? 0),
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(posts)
      .where(eq(posts.status, "published"))
      .then((r) => r[0]?.count ?? 0),
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(queue)
      .where(eq(queue.status, "pending"))
      .then((r) => r[0]?.count ?? 0),
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(queue)
      .where(eq(queue.status, "failed"))
      .then((r) => r[0]?.count ?? 0),
  ]);

  const successRate = total > 0 ? Math.round((published / total) * 100) : 0;

  return { total, published, queued, failed, successRate };
}
