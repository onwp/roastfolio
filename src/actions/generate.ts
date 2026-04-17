"use server";

import { db } from "@/db";
import { queue, posts } from "@/db/schema";
import { revalidatePath } from "next/cache";
import { stripProtocol } from "@/lib/utils";
import { eq } from "drizzle-orm";
import { requireAdmin, isValidDomain } from "@/lib/auth";

type Result =
  | { success: true; queueId: string }
  | { success: false; error: string };

export async function triggerGeneration(formData: FormData): Promise<Result> {
  try {
    await requireAdmin();
  } catch {
    return { success: false, error: "Unauthorized" };
  }

  const rawUrl = formData.get("siteUrl");
  if (typeof rawUrl !== "string" || !rawUrl.trim()) {
    return { success: false, error: "URL is required" };
  }

  const siteUrl = stripProtocol(rawUrl.trim());
  if (!isValidDomain(siteUrl)) {
    return { success: false, error: "Invalid domain" };
  }

  try {
    const existingInQueue = await db
      .select({ id: queue.id })
      .from(queue)
      .where(eq(queue.siteUrl, siteUrl))
      .limit(1);
    if (existingInQueue.length > 0) {
      return { success: false, error: "Already in queue" };
    }

    const existingPost = await db
      .select({ id: posts.id })
      .from(posts)
      .where(eq(posts.siteUrl, siteUrl))
      .limit(1);
    if (existingPost.length > 0) {
      return { success: false, error: "Already roasted" };
    }

    const [inserted] = await db
      .insert(queue)
      .values({ siteUrl, source: "manual", priority: 10 })
      .returning({ id: queue.id });

    if (!inserted) {
      return { success: false, error: "Failed to add to queue" };
    }

    revalidatePath("/admin/queue");
    revalidatePath("/admin/new");
    revalidatePath("/admin");
    return { success: true, queueId: inserted.id };
  } catch (error) {
    console.error("triggerGeneration failed:", error);
    return { success: false, error: "Failed to add to queue" };
  }
}
