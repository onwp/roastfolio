"use server";

import { db } from "@/db";
import { posts, sections, screenshots } from "@/db/schema";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { deleteFromR2 } from "@/lib/r2";
import { requireAdmin, isValidUUID } from "@/lib/auth";
import { SEVERITIES, SITE_TYPES, type Severity, type SiteType } from "@/lib/constants";

type Result = { success: true } | { success: false; error: string };

function isSeverity(value: string): value is Severity {
  return (SEVERITIES as readonly string[]).includes(value);
}
function isSiteType(value: string): value is SiteType {
  return (SITE_TYPES as readonly string[]).includes(value);
}

async function guard(): Promise<Result | null> {
  try {
    await requireAdmin();
    return null;
  } catch {
    return { success: false, error: "Unauthorized" };
  }
}

export async function publishPost(postId: string): Promise<Result> {
  const denied = await guard();
  if (denied) return denied;
  if (!isValidUUID(postId)) return { success: false, error: "Invalid post ID" };

  try {
    await db
      .update(posts)
      .set({
        status: "published",
        publishedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(posts.id, postId));
    revalidatePath("/");
    revalidatePath("/admin");
    revalidatePath("/admin/published");
    return { success: true };
  } catch (error) {
    console.error("publishPost failed:", error);
    return { success: false, error: "Failed to publish post" };
  }
}

export async function unpublishPost(postId: string): Promise<Result> {
  const denied = await guard();
  if (denied) return denied;
  if (!isValidUUID(postId)) return { success: false, error: "Invalid post ID" };

  try {
    await db
      .update(posts)
      .set({ status: "draft", updatedAt: new Date() })
      .where(eq(posts.id, postId));
    revalidatePath("/");
    revalidatePath("/admin");
    revalidatePath("/admin/published");
    return { success: true };
  } catch (error) {
    console.error("unpublishPost failed:", error);
    return { success: false, error: "Failed to unpublish post" };
  }
}

export async function deletePost(postId: string): Promise<Result> {
  const denied = await guard();
  if (denied) return denied;
  if (!isValidUUID(postId)) return { success: false, error: "Invalid post ID" };

  try {
    const postScreenshots = await db
      .select({ r2Key: screenshots.r2Key })
      .from(screenshots)
      .where(eq(screenshots.postId, postId));

    await Promise.allSettled(
      postScreenshots.map((s) => deleteFromR2(s.r2Key))
    );

    await db.delete(posts).where(eq(posts.id, postId));

    revalidatePath("/");
    revalidatePath("/admin");
    revalidatePath("/admin/published");
    return { success: true };
  } catch (error) {
    console.error("deletePost failed:", error);
    return { success: false, error: "Failed to delete post" };
  }
}

interface UpdatePostInput {
  siteName?: string;
  score?: number;
  severity?: string;
  siteType?: string;
  overallSummary?: string;
  pros?: string[];
  cons?: string[];
  suggestions?: string[];
}

export async function updatePost(
  postId: string,
  data: UpdatePostInput
): Promise<Result> {
  const denied = await guard();
  if (denied) return denied;
  if (!isValidUUID(postId)) return { success: false, error: "Invalid post ID" };

  if (data.score !== undefined && (data.score < 0 || data.score > 100)) {
    return { success: false, error: "Score must be between 0 and 100" };
  }
  if (data.severity !== undefined && !isSeverity(data.severity)) {
    return { success: false, error: "Invalid severity value" };
  }
  if (data.siteType !== undefined && !isSiteType(data.siteType)) {
    return { success: false, error: "Invalid site type" };
  }

  const updateFields: Partial<typeof posts.$inferInsert> = {
    updatedAt: new Date(),
  };
  if (data.siteName !== undefined) updateFields.siteName = data.siteName;
  if (data.score !== undefined) updateFields.score = data.score;
  if (data.severity !== undefined) updateFields.severity = data.severity;
  if (data.siteType !== undefined) updateFields.siteType = data.siteType;
  if (data.overallSummary !== undefined)
    updateFields.overallSummary = data.overallSummary;
  if (data.pros !== undefined) updateFields.pros = data.pros;
  if (data.cons !== undefined) updateFields.cons = data.cons;
  if (data.suggestions !== undefined) updateFields.suggestions = data.suggestions;

  try {
    await db.update(posts).set(updateFields).where(eq(posts.id, postId));
    revalidatePath("/");
    revalidatePath("/admin");
    revalidatePath("/admin/published");
    return { success: true };
  } catch (error) {
    console.error("updatePost failed:", error);
    return { success: false, error: "Failed to update post" };
  }
}

export async function updateSection(
  sectionId: string,
  data: { content?: string; score?: number; name?: string }
): Promise<Result> {
  const denied = await guard();
  if (denied) return denied;
  if (!isValidUUID(sectionId))
    return { success: false, error: "Invalid section ID" };
  if (data.score !== undefined && (data.score < 0 || data.score > 100)) {
    return { success: false, error: "Score must be between 0 and 100" };
  }

  const sectionUpdate: Partial<typeof sections.$inferInsert> = {};
  if (data.content !== undefined) sectionUpdate.content = data.content;
  if (data.score !== undefined) sectionUpdate.score = data.score;
  if (data.name !== undefined) sectionUpdate.name = data.name;

  try {
    await db
      .update(sections)
      .set(sectionUpdate)
      .where(eq(sections.id, sectionId));
    return { success: true };
  } catch (error) {
    console.error("updateSection failed:", error);
    return { success: false, error: "Failed to update section" };
  }
}
