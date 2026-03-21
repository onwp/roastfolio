import { db } from "@/db";
import { queue } from "@/db/schema";
import { eq, desc, asc, and, sql } from "drizzle-orm";
import type { QueueStatus } from "@/lib/constants";

export async function getQueueItems(status?: QueueStatus) {
  const conditions = status ? [eq(queue.status, status)] : [];
  return db
    .select()
    .from(queue)
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(queue.priority), asc(queue.createdAt));
}

export async function getNextPendingItem() {
  const result = await db
    .select()
    .from(queue)
    .where(eq(queue.status, "pending"))
    .orderBy(desc(queue.priority), asc(queue.createdAt))
    .limit(1);
  return result[0] ?? null;
}

export async function updateQueueStatus(
  id: string,
  status: QueueStatus,
  errorMessage?: string
) {
  await db
    .update(queue)
    .set({
      status,
      errorMessage: errorMessage ?? null,
      updatedAt: new Date(),
    })
    .where(eq(queue.id, id));
}

export async function addToQueue(
  siteUrl: string,
  options: { siteName?: string; category?: string; source?: string } = {}
) {
  const result = await db
    .insert(queue)
    .values({
      siteUrl,
      siteName: options.siteName,
      category: options.category,
      source: options.source ?? "manual",
    })
    .returning();
  return result[0];
}

export async function getQueueCount(status?: QueueStatus) {
  const conditions = status ? [eq(queue.status, status)] : [];
  const result = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(queue)
    .where(conditions.length ? and(...conditions) : undefined);
  return result[0]?.count ?? 0;
}

export async function deleteQueueItem(id: string) {
  await db.delete(queue).where(eq(queue.id, id));
}

export async function retryQueueItem(id: string) {
  await db
    .update(queue)
    .set({
      status: "pending",
      errorMessage: null,
      retryCount: sql`${queue.retryCount} + 1`,
      updatedAt: new Date(),
    })
    .where(eq(queue.id, id));
}
