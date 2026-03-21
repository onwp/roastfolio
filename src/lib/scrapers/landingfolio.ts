import { BaseScraper } from "./base-scraper";
import type { ScrapedSite } from "./types";

/**
 * godly.website scraper (replaces landingfolio.com which is fully client-rendered).
 * godly.website serves external links directly in SSR HTML with ?ref=godly params.
 * Single page gallery — no pagination needed.
 */

const SKIP_DOMAINS = new Set([
  "godly.website", "twitter.com", "x.com", "facebook.com",
  "linkedin.com", "github.com", "google.com", "fonts.googleapis.com",
]);

export class GodlyWebsiteScraper extends BaseScraper {
  get sourceName() { return "seed-godly"; }

  getPageUrl(_page: number): string {
    return "https://godly.website";
  }

  getTotalPages(_html: string): number {
    return 1; // Single page gallery
  }

  parsePage(html: string): ScrapedSite[] {
    const sites: ScrapedSite[] = [];
    const seen = new Set<string>();

    const linkPattern = /href="(https?:\/\/[^"]+\?ref=godly[^"]*)"/gi;
    let match;
    while ((match = linkPattern.exec(html)) !== null) {
      const href = match[1];

      let domain: string;
      try {
        const u = new URL(href);
        domain = u.hostname.replace(/^www\./, "");
      } catch {
        continue;
      }

      if (SKIP_DOMAINS.has(domain)) continue;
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
