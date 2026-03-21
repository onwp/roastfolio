"use server";

import { db } from "@/db";
import { queue, posts } from "@/db/schema";
import { eq, sql, and, inArray } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { stripProtocol } from "@/lib/utils";
import { requireAdmin, isValidUUID, isValidDomain } from "@/lib/auth";

export async function addToQueue(formData: FormData) {
  try {
    await requireAdmin();
  } catch {
    return { success: false, error: "Unauthorized" };
  }

  const siteUrl = formData.get("siteUrl") as string;
  if (!siteUrl) return { success: false, error: "URL is required" };

  const cleanUrl = stripProtocol(siteUrl.trim());
  if (!isValidDomain(cleanUrl)) {
    return { success: false, error: "Invalid domain" };
  }

  try {
    // Check for duplicate
    const existing = await db
      .select({ id: queue.id })
      .from(queue)
      .where(eq(queue.siteUrl, cleanUrl))
      .limit(1);

    const existingPost = await db
      .select({ id: posts.id })
      .from(posts)
      .where(eq(posts.siteUrl, cleanUrl))
      .limit(1);

    if (existing.length > 0 || existingPost.length > 0) {
      return { success: false, error: "URL already exists in queue or posts" };
    }

    await db.insert(queue).values({
      siteUrl: cleanUrl,
      source: "manual",
    });

    revalidatePath("/admin/queue");
    revalidatePath("/admin");
    return { success: true };
  } catch (error) {
    return { success: false, error: "Failed to add to queue" };
  }
}

export async function addBulkToQueue(formData: FormData) {
  try {
    await requireAdmin();
  } catch {
    return { success: false, error: "Unauthorized" };
  }

  const urlsText = formData.get("urls") as string;
  if (!urlsText) return { success: false, error: "URLs required" };

  const urls = urlsText
    .split("\n")
    .map((u) => stripProtocol(u.trim()))
    .filter((u) => u.length > 0 && isValidDomain(u));

  // Batch dedup check instead of N+1 queries
  const existingInQueue = urls.length > 0
    ? await db.select({ siteUrl: queue.siteUrl }).from(queue).where(inArray(queue.siteUrl, urls))
    : [];
  const existingInPosts = urls.length > 0
    ? await db.select({ siteUrl: posts.siteUrl }).from(posts).where(inArray(posts.siteUrl, urls))
    : [];
  const existingUrls = new Set([
    ...existingInQueue.map(r => r.siteUrl),
    ...existingInPosts.map(r => r.siteUrl),
  ]);

  let queued = 0;
  let duplicates = 0;

  for (const url of urls) {
    if (existingUrls.has(url)) {
      duplicates++;
      continue;
    }
    try {
      await db.insert(queue).values({
        siteUrl: url,
        source: "bulk",
      });
      queued++;
      existingUrls.add(url); // prevent dupes within same batch
    } catch {
      // Skip individual failures
    }
  }

  revalidatePath("/admin/queue");
  revalidatePath("/admin");
  return { success: true, queued, duplicates, total: urls.length };
}

export async function deleteQueueItem(id: string) {
  try {
    await requireAdmin();
    if (!isValidUUID(id)) return { success: false, error: "Invalid ID" };
    await db.delete(queue).where(eq(queue.id, id));
    revalidatePath("/admin/queue");
    return { success: true };
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return { success: false, error: "Unauthorized" };
    }
    return { success: false, error: "Failed to delete queue item" };
  }
}

export async function retryQueueItem(id: string) {
  try {
    await requireAdmin();
    if (!isValidUUID(id)) return { success: false, error: "Invalid ID" };

    // Check current retry count before allowing retry
    const [item] = await db
      .select({ retryCount: queue.retryCount })
      .from(queue)
      .where(eq(queue.id, id))
      .limit(1);

    if (!item) return { success: false, error: "Queue item not found" };
    if (item.retryCount >= 5) return { success: false, error: "Max retries reached" };

    await db
      .update(queue)
      .set({
        status: "pending",
        errorMessage: null,
        retryCount: sql`${queue.retryCount} + 1`,
        updatedAt: new Date(),
      })
      .where(eq(queue.id, id));
    revalidatePath("/admin/queue");
    return { success: true };
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return { success: false, error: "Unauthorized" };
    }
    return { success: false, error: "Failed to retry queue item" };
  }
}
