import { BaseScraper } from "./base-scraper";
import type { ScrapedSite } from "./types";

/**
 * Lapa.ninja scraper — two-pass approach:
 * 1. Listing pages have internal links like href="/post/slug/" with title="Site Name"
 * 2. We extract the slug + name from listing, then construct the site URL from the slug
 *    (lapa.ninja post pages contain the external URL, but scraping each is too slow)
 *
 * The site name from `title` attribute and slug are used to queue the item.
 * The actual site URL will need to be resolved by the generation worker.
 *
 * Alternative approach: extract from category pages which have external links.
 */
export class LapaNinjaScraper extends BaseScraper {
  get sourceName() { return "seed-lapaninja"; }

  getPageUrl(page: number): string {
    return page === 1
      ? "https://www.lapa.ninja/category/saas/"
      : `https://www.lapa.ninja/category/saas/${page}/`;
  }

  getTotalPages(html: string): number {
    // Look for pagination
    const matches = html.match(/\/category\/saas\/(\d+)\//g);
    if (!matches) return 1;
    const pages = matches.map(m => parseInt(m.match(/(\d+)/)?.[1] || "1"));
    return Math.max(...pages, 1);
  }

  parsePage(html: string): ScrapedSite[] {
    const sites: ScrapedSite[] = [];
    const seen = new Set<string>();

    // Pattern: <a href=/post/slug/ title="Site Name" ...>
    // Also matches: <a href="/post/slug/" title="Site Name" ...>
    // Match both quoted title="Site Name" and unquoted title=Name
    const postPattern = /href=["']?\/post\/([-a-z0-9]+)\/?["']?\s[^>]*?title="([^"]+)"/gi;
    const postPatternUnquoted = /href=["']?\/post\/([-a-z0-9]+)\/?["']?\s[^>]*?title=([^\s>]+)/gi;
    const allMatches: Array<[string, string]> = [];

    let match: RegExpExecArray | null;
    while ((match = postPattern.exec(html)) !== null) {
      allMatches.push([match[1], match[2]]);
    }
    while ((match = postPatternUnquoted.exec(html)) !== null) {
      if (!allMatches.some(m => m[0] === match![1])) {
        allMatches.push([match[1], match[2]]);
      }
    }

    for (const [slug, rawName] of allMatches) {
      const name = rawName.trim();

      if (seen.has(slug)) continue;
      seen.add(slug);

      // Skip sponsored/ad entries
      if (name.toLowerCase() === "webflow") continue;

      sites.push({
        url: `${slug}.com`, // Best-guess domain from slug, will be validated by generation worker
        name,
        category: "saas",
        sourceUrl: this.getPageUrl(1),
        source: this.sourceName,
      });
    }

    // Also try extracting external links (some pages have them directly)
    const extPattern = /href="(https?:\/\/[^"]+)"/gi;
    let extMatch: RegExpExecArray | null;
    while ((extMatch = extPattern.exec(html)) !== null) {
      const href = extMatch[1];
      let domain: string;
      try {
        const u = new URL(href);
        domain = u.hostname.replace(/^www\./, "");
      } catch { continue; }

      if (domain.includes("lapa.ninja")) continue;
      if (domain.includes("webflow.com") || domain.includes("mobbin.com")) continue;
      if (domain.includes("twitter.com") || domain.includes("google")) continue;

      if (seen.has(domain)) continue;
      seen.add(domain);

      const name = domain.split(".")[0];
      sites.push({
        url: domain,
        name: name.charAt(0).toUpperCase() + name.slice(1),
        category: "landing-page",
        sourceUrl: this.getPageUrl(1),
        source: this.sourceName,
      });
    }

    return sites;
  }
}
