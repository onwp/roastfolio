"use server";

import { db } from "@/db";
import { queue, posts } from "@/db/schema";
import { inArray } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { requireAdmin, isValidDomain } from "@/lib/auth";
import {
  getScraper,
  getAllowedScrapedSources,
  type ScrapedSite,
} from "@/lib/scrapers";

export async function importFromSource(source: string) {
  try {
    await requireAdmin();
  } catch {
    return { success: false as const, error: "Unauthorized" };
  }

  const scraper = getScraper(source);
  if (!scraper) {
    return { success: false as const, error: `Unknown source: ${source}` };
  }

  try {
    const result = await scraper.scrape();
    return {
      success: true as const,
      sites: result.sites,
      totalPages: result.totalPages,
      errors: result.errors,
    };
  } catch (e) {
    return {
      success: false as const,
      error: e instanceof Error ? e.message : "Scraping failed",
    };
  }
}

export async function queueScrapedSites(sites: ScrapedSite[]) {
  try {
    await requireAdmin();
  } catch {
    return { success: false as const, error: "Unauthorized" };
  }

  const allowedSources = getAllowedScrapedSources();
  const urls = sites.map((s) => s.url);

  const existingInQueue =
    urls.length > 0
      ? await db
          .select({ siteUrl: queue.siteUrl })
          .from(queue)
          .where(inArray(queue.siteUrl, urls))
      : [];
  const existingInPosts =
    urls.length > 0
      ? await db
          .select({ siteUrl: posts.siteUrl })
          .from(posts)
          .where(inArray(posts.siteUrl, urls))
      : [];
  const existingUrls = new Set([
    ...existingInQueue.map((r) => r.siteUrl),
    ...existingInPosts.map((r) => r.siteUrl),
  ]);

  let queued = 0;
  let duplicates = 0;
  let rejected = 0;

  for (const site of sites) {
    if (existingUrls.has(site.url)) {
      duplicates++;
      continue;
    }
    if (!isValidDomain(site.url)) {
      rejected++;
      continue;
    }

    const safeName = site.name ? site.name.slice(0, 200) : null;
    const safeCategory = site.category ? site.category.slice(0, 50) : null;
    const safeSource = allowedSources.has(site.source)
      ? site.source
      : "seed-unknown";

    try {
      await db.insert(queue).values({
        siteUrl: site.url,
        siteName: safeName,
        category: safeCategory,
        source: safeSource,
      });
      queued++;
      existingUrls.add(site.url);
    } catch {
      // Race against a concurrent insert on the same URL; treat as duplicate.
      duplicates++;
    }
  }

  revalidatePath("/admin/queue");
  revalidatePath("/admin");
  return {
    success: true as const,
    queued,
    duplicates,
    rejected,
    total: sites.length,
  };
}
