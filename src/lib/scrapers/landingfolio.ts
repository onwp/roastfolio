import { BaseScraper } from "./base-scraper";
import type { ScrapedSite } from "./types";

export class LandingfolioScraper extends BaseScraper {
  get sourceName() { return "seed-landingfolio"; }

  getPageUrl(page: number): string {
    return page === 1
      ? "https://www.landingfolio.com/inspiration/landing-page"
      : `https://www.landingfolio.com/inspiration/landing-page?page=${page}`;
  }

  getTotalPages(html: string): number {
    const matches = html.match(/page=(\d+)/g);
    if (!matches) return 1;
    const pages = matches.map(m => parseInt(m.match(/(\d+)/)?.[1] || "1"));
    return Math.max(...pages, 1);
  }

  parsePage(html: string): ScrapedSite[] {
    const sites: ScrapedSite[] = [];
    const linkPattern = /<a[^>]+href="(https?:\/\/[^"]+)"[^>]*(?:target="_blank"|rel="nofollow")[^>]*>/gi;
    const seen = new Set<string>();

    for (const m of html.matchAll(linkPattern)) {
      const href = m[1];
      if (href.includes("landingfolio.com")) continue;
      if (href.includes("twitter.com") || href.includes("facebook.com")) continue;
      if (href.includes("linkedin.com") || href.includes("github.com")) continue;

      const url = this.normalizeUrl(href);
      if (seen.has(url)) continue;
      seen.add(url);

      const domain = url.split("/")[0];
      const name = domain.split(".")[0];

      sites.push({
        url,
        name: name.charAt(0).toUpperCase() + name.slice(1),
        category: "landing-page",
        sourceUrl: this.getPageUrl(1),
        source: this.sourceName,
      });
    }

    return sites;
  }
}
