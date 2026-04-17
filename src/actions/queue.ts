"use server";

import { db } from "@/db";
import { queue, posts } from "@/db/schema";
import { eq, sql, inArray } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { stripProtocol } from "@/lib/utils";
import { requireAdmin, isValidUUID, isValidDomain } from "@/lib/auth";

type Result =
  | { success: true; queued?: number; duplicates?: number; total?: number }
  | { success: false; error: string };

const MAX_RETRIES = 5;
const MAX_BULK_URLS = 1000;

async function guard(): Promise<Result | null> {
  try {
    await requireAdmin();
    return null;
  } catch {
    return { success: false, error: "Unauthorized" };
  }
}

export async function addToQueue(formData: FormData): Promise<Result> {
  const denied = await guard();
  if (denied) return denied;

  const raw = formData.get("siteUrl");
  if (typeof raw !== "string" || !raw.trim()) {
    return { success: false, error: "URL is required" };
  }

  const cleanUrl = stripProtocol(raw.trim());
  if (!isValidDomain(cleanUrl)) {
    return { success: false, error: "Invalid domain" };
  }

  try {
    const [existingQueue] = await db
      .select({ id: queue.id })
      .from(queue)
      .where(eq(queue.siteUrl, cleanUrl))
      .limit(1);
    const [existingPost] = await db
      .select({ id: posts.id })
      .from(posts)
      .where(eq(posts.siteUrl, cleanUrl))
      .limit(1);
    if (existingQueue || existingPost) {
      return {
        success: false,
        error: "URL already exists in queue or posts",
      };
    }

    await db.insert(queue).values({ siteUrl: cleanUrl, source: "manual" });
    revalidatePath("/admin/queue");
    revalidatePath("/admin");
    return { success: true };
  } catch (error) {
    console.error("addToQueue failed:", error);
    return { success: false, error: "Failed to add to queue" };
  }
}

export async function addBulkToQueue(formData: FormData): Promise<Result> {
  const denied = await guard();
  if (denied) return denied;

  const raw = formData.get("urls");
  if (typeof raw !== "string" || !raw.trim()) {
    return { success: false, error: "URLs required" };
  }

  const urls = raw
    .split("\n")
    .map((u) => stripProtocol(u.trim()))
    .filter((u) => u.length > 0 && isValidDomain(u))
    .slice(0, MAX_BULK_URLS);

  if (urls.length === 0) {
    return { success: false, error: "No valid URLs provided" };
  }

  try {
    const existingInQueue = await db
      .select({ siteUrl: queue.siteUrl })
      .from(queue)
      .where(inArray(queue.siteUrl, urls));
    const existingInPosts = await db
      .select({ siteUrl: posts.siteUrl })
      .from(posts)
      .where(inArray(posts.siteUrl, urls));
    const existingUrls = new Set([
      ...existingInQueue.map((r) => r.siteUrl),
      ...existingInPosts.map((r) => r.siteUrl),
    ]);

    let queued = 0;
    let duplicates = 0;

    for (const url of urls) {
      if (existingUrls.has(url)) {
        duplicates++;
        continue;
      }
      try {
        await db.insert(queue).values({ siteUrl: url, source: "bulk" });
        queued++;
        existingUrls.add(url);
      } catch (err) {
        console.warn("addBulkToQueue insert failed:", url, err);
        duplicates++;
      }
    }

    revalidatePath("/admin/queue");
    revalidatePath("/admin");
    return { success: true, queued, duplicates, total: urls.length };
  } catch (error) {
    console.error("addBulkToQueue failed:", error);
    return { success: false, error: "Failed to enqueue URLs" };
  }
}

export async function deleteQueueItem(id: string): Promise<Result> {
  const denied = await guard();
  if (denied) return denied;
  if (!isValidUUID(id)) return { success: false, error: "Invalid ID" };

  try {
    await db.delete(queue).where(eq(queue.id, id));
    revalidatePath("/admin/queue");
    return { success: true };
  } catch (error) {
    console.error("deleteQueueItem failed:", error);
    return { success: false, error: "Failed to delete queue item" };
  }
}

export async function retryQueueItem(id: string): Promise<Result> {
  const denied = await guard();
  if (denied) return denied;
  if (!isValidUUID(id)) return { success: false, error: "Invalid ID" };

  try {
    const [item] = await db
      .select({ retryCount: queue.retryCount })
      .from(queue)
      .where(eq(queue.id, id))
      .limit(1);
    if (!item) return { success: false, error: "Queue item not found" };
    if (item.retryCount >= MAX_RETRIES) {
      return { success: false, error: "Max retries reached" };
    }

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
    console.error("retryQueueItem failed:", error);
    return { success: false, error: "Failed to retry queue item" };
  }
}
