import { BaseScraper } from "./base-scraper";
import type { ScrapedSite } from "./types";

const SKIP_DOMAINS = new Set([
  "saaslandingpage.com", "saasinterface.com",
  "twitter.com", "x.com", "facebook.com", "linkedin.com",
  "github.com", "gmpg.org", "fonts.googleapis.com",
  "webflow.com", "framer.link", "mobbin.com",
]);

export class SaasLandingPageScraper extends BaseScraper {
  get sourceName() { return "seed-saaslandingpage"; }

  getPageUrl(page: number): string {
    return page === 1
      ? "https://saaslandingpage.com"
      : `https://saaslandingpage.com/page/${page}/`;
  }

  getTotalPages(html: string): number {
    const matches = html.match(/\/page\/(\d+)\//g);
    if (!matches) return 1;
    const pages = matches.map(m => parseInt(m.match(/(\d+)/)?.[1] || "1"));
    return Math.max(...pages, 1);
  }

  parsePage(html: string): ScrapedSite[] {
    const sites: ScrapedSite[] = [];
    const seen = new Set<string>();

    // Match all href="https://..." links (any attribute order)
    const linkPattern = /href="(https?:\/\/[^"]+)"/gi;
    let match;
    while ((match = linkPattern.exec(html)) !== null) {
      const href = match[1];

      // Extract domain
      let domain: string;
      try {
        const u = new URL(href);
        domain = u.hostname.replace(/^www\./, "");
      } catch {
        continue;
      }

      // Skip known non-site domains and promo links
      if (SKIP_DOMAINS.has(domain)) continue;
      if (href.includes("utm_source=slp")) continue;

      if (seen.has(domain)) continue;
      seen.add(domain);

      const name = domain.split(".")[0];
      sites.push({
        url: domain,
        name: name.charAt(0).toUpperCase() + name.slice(1),
        category: "saas",
        sourceUrl: this.getPageUrl(1),
        source: this.sourceName,
      });
    }

    return sites;
  }
}
