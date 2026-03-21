import { DEFAULT_CONFIG, type ScrapedSite, type ScrapeResult, type ScraperConfig } from "./types";
import { stripProtocol } from "@/lib/utils";

export abstract class BaseScraper {
  protected config: ScraperConfig;

  constructor(config: Partial<ScraperConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config };
  }

  abstract get sourceName(): string;
  abstract getPageUrl(page: number): string;
  abstract parsePage(html: string): ScrapedSite[];
  abstract getTotalPages(html: string): number;

  protected normalizeUrl(url: string): string {
    return stripProtocol(url.trim()).replace(/\/+$/, "");
  }

  protected async fetchPage(url: string): Promise<string> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.config.timeout);

    try {
      const res = await fetch(url, {
        headers: { "User-Agent": this.config.userAgent },
        signal: controller.signal,
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.text();
    } finally {
      clearTimeout(timeoutId);
    }
  }

  protected delay(): Promise<void> {
    return new Promise(r => setTimeout(r, this.config.delayMs));
  }

  async scrape(onProgress?: (current: number, total: number, site: ScrapedSite) => void): Promise<ScrapeResult> {
    const allSites: ScrapedSite[] = [];
    const errors: string[] = [];
    let totalPages = 1;

    for (let page = 1; page <= Math.min(totalPages, this.config.maxPages); page++) {
      try {
        const url = this.getPageUrl(page);
        const html = await this.fetchPage(url);

        if (page === 1) {
          totalPages = this.getTotalPages(html);
        }

        const sites = this.parsePage(html);
        for (const site of sites) {
          site.url = this.normalizeUrl(site.url);
          if (site.url && site.url.includes(".")) {
            allSites.push(site);
            onProgress?.(allSites.length, -1, site);
          }
        }

        if (page < Math.min(totalPages, this.config.maxPages)) {
          await this.delay();
        }
      } catch (e) {
        errors.push(`Page ${page}: ${e instanceof Error ? e.message : String(e)}`);
      }
    }

    return { sites: allSites, totalPages, errors };
  }
}
