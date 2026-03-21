"use server";

import { db } from "@/db";
import { posts, sections, screenshots } from "@/db/schema";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { deleteFromR2 } from "@/lib/r2";
import { requireAdmin, isValidUUID } from "@/lib/auth";
import { SEVERITIES, SITE_TYPES } from "@/lib/constants";

export async function publishPost(postId: string) {
  try {
    await requireAdmin();
    if (!isValidUUID(postId)) return { success: false, error: "Invalid post ID" };
    await db
      .update(posts)
      .set({ status: "published", publishedAt: new Date(), updatedAt: new Date() })
      .where(eq(posts.id, postId));
    revalidatePath("/");
    revalidatePath("/admin");
    return { success: true };
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return { success: false, error: "Unauthorized" };
    }
    return { success: false, error: "Failed to publish post" };
  }
}

export async function unpublishPost(postId: string) {
  try {
    await requireAdmin();
    if (!isValidUUID(postId)) return { success: false, error: "Invalid post ID" };
    await db
      .update(posts)
      .set({ status: "draft", updatedAt: new Date() })
      .where(eq(posts.id, postId));
    revalidatePath("/");
    revalidatePath("/admin");
    return { success: true };
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return { success: false, error: "Unauthorized" };
    }
    return { success: false, error: "Failed to unpublish post" };
  }
}

export async function deletePost(postId: string) {
  try {
    await requireAdmin();
    if (!isValidUUID(postId)) return { success: false, error: "Invalid post ID" };

    // Get screenshots to delete from R2
    const postScreenshots = await db
      .select({ r2Key: screenshots.r2Key })
      .from(screenshots)
      .where(eq(screenshots.postId, postId));

    // Delete from R2
    await Promise.allSettled(
      postScreenshots.map((s) => deleteFromR2(s.r2Key))
    );

    // Cascade delete handles sections and screenshots in DB
    await db.delete(posts).where(eq(posts.id, postId));

    revalidatePath("/");
    revalidatePath("/admin");
    return { success: true };
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return { success: false, error: "Unauthorized" };
    }
    return { success: false, error: "Failed to delete post" };
  }
}

export async function updatePost(
  postId: string,
  data: {
    siteName?: string;
    score?: number;
    severity?: string;
    siteType?: string;
    overallSummary?: string;
    pros?: string[];
    cons?: string[];
    suggestions?: string[];
  }
) {
  try {
    await requireAdmin();
    if (!isValidUUID(postId)) return { success: false, error: "Invalid post ID" };

    // Validate fields if provided
    if (data.score !== undefined && (data.score < 0 || data.score > 100)) {
      return { success: false, error: "Score must be between 0 and 100" };
    }
    if (data.severity !== undefined && !SEVERITIES.includes(data.severity as typeof SEVERITIES[number])) {
      return { success: false, error: "Invalid severity value" };
    }
    if (data.siteType !== undefined && !SITE_TYPES.includes(data.siteType as typeof SITE_TYPES[number])) {
      return { success: false, error: "Invalid site type" };
    }

    // Build typed update object with explicit field mapping
    const updateFields: Partial<typeof posts.$inferInsert> = { updatedAt: new Date() };
    if (data.siteName !== undefined) updateFields.siteName = data.siteName;
    if (data.score !== undefined) updateFields.score = data.score;
    if (data.severity !== undefined) updateFields.severity = data.severity;
    if (data.siteType !== undefined) updateFields.siteType = data.siteType;
    if (data.overallSummary !== undefined) updateFields.overallSummary = data.overallSummary;
    if (data.pros !== undefined) updateFields.pros = data.pros;
    if (data.cons !== undefined) updateFields.cons = data.cons;
    if (data.suggestions !== undefined) updateFields.suggestions = data.suggestions;

    await db
      .update(posts)
      .set(updateFields)
      .where(eq(posts.id, postId));
    revalidatePath("/");
    revalidatePath("/admin");
    return { success: true };
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return { success: false, error: "Unauthorized" };
    }
    return { success: false, error: "Failed to update post" };
  }
}

export async function updateSection(
  sectionId: string,
  data: { content?: string; score?: number; name?: string }
) {
  try {
    await requireAdmin();
    if (!isValidUUID(sectionId)) return { success: false, error: "Invalid section ID" };
    if (data.score !== undefined && (data.score < 0 || data.score > 100)) {
      return { success: false, error: "Score must be between 0 and 100" };
    }
    const sectionUpdate: Partial<typeof sections.$inferInsert> = {};
    if (data.content !== undefined) sectionUpdate.content = data.content;
    if (data.score !== undefined) sectionUpdate.score = data.score;
    if (data.name !== undefined) sectionUpdate.name = data.name;
    await db.update(sections).set(sectionUpdate).where(eq(sections.id, sectionId));
    return { success: true };
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return { success: false, error: "Unauthorized" };
    }
    return { success: false, error: "Failed to update section" };
  }
}
