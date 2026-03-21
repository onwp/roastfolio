/**
 * Gallery Scraper Seed Script
 * Usage: npx tsx scripts/seed-gallery.ts <source-domain>
 * Supported: saaslandingpage.com, landingfolio.com, lapa.ninja
 */
import * as fs from "fs";
import { db } from "../src/db";
import { queue, posts } from "../src/db/schema";
import { eq } from "drizzle-orm";
import { stripProtocol } from "../src/lib/utils";
import { getScraper, getAvailableSources } from "../src/lib/scrapers";

async function isDuplicate(url: string): Promise<boolean> {
  const inQueue = await db.select({ id: queue.id }).from(queue).where(eq(queue.siteUrl, url)).limit(1);
  if (inQueue.length > 0) return true;
  const inPosts = await db.select({ id: posts.id }).from(posts).where(eq(posts.siteUrl, url)).limit(1);
  return inPosts.length > 0;
}

async function seedFromList(urls: string[], source: string) {
  let added = 0, skipped = 0;
  for (const rawUrl of urls) {
    const url = stripProtocol(rawUrl.trim());
    if (!url || !url.includes(".")) { skipped++; continue; }
    if (await isDuplicate(url)) { skipped++; continue; }
    await db.insert(queue).values({ siteUrl: url, source: `seed-${source}` });
    added++;
    console.log(`  + ${url}`);
  }
  return { added, skipped };
}

async function main() {
  const source = process.argv[2];
  const available = getAvailableSources();

  if (!source) {
    console.log("Usage: npx tsx scripts/seed-gallery.ts <source>");
    console.log(`Supported: ${available.join(", ")}`);
    console.log("\nOr pipe a file: npx tsx scripts/seed-gallery.ts manual < urls.txt");
    process.exit(1);
  }

  console.log(`Seeding from: ${source}\n`);

  // Manual URL list from stdin
  if (source === "manual" || source === "file") {
    const stdin = fs.readFileSync("/dev/stdin", "utf-8");
    const urls = stdin.split("\n").filter((u: string) => u.trim());
    const { added, skipped } = await seedFromList(urls, "manual");
    console.log(`\nDone: ${added} added, ${skipped} skipped`);
    process.exit(0);
  }

  // Automated scraping
  const scraper = getScraper(source);
  if (!scraper) {
    console.log(`Unknown source: ${source}`);
    console.log(`Supported: ${available.join(", ")}`);
    process.exit(1);
  }

  try {
    const result = await scraper.scrape((current, _total, site) => {
      console.log(`  [${current}] ${site.url} (${site.name})`);
    });

    console.log(`\nScraped ${result.sites.length} sites from ${result.totalPages} pages.`);
    if (result.errors.length > 0) {
      console.log(`Errors: ${result.errors.join(", ")}`);
    }

    // Insert into queue with dedup
    let added = 0, skipped = 0;
    for (const site of result.sites) {
      if (await isDuplicate(site.url)) { skipped++; continue; }
      await db.insert(queue).values({
        siteUrl: site.url,
        siteName: site.name,
        category: site.category,
        source: site.source,
      });
      added++;
    }

    console.log(`\nDone: ${added} added, ${skipped} duplicates skipped`);
  } catch (e) {
    console.error("Scraping failed:", e instanceof Error ? e.message : e);
    process.exit(1);
  }

  process.exit(0);
}
main();
