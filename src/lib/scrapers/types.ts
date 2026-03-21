export interface ScrapedSite {
  url: string;
  name: string | null;
  category: string | null;
  sourceUrl: string;
  source: string;
}

export interface ScrapeResult {
  sites: ScrapedSite[];
  totalPages: number;
  errors: string[];
}

export interface ScraperConfig {
  maxPages: number;
  delayMs: number;
  timeout: number;
  userAgent: string;
}

export const DEFAULT_CONFIG: ScraperConfig = {
  maxPages: 20,
  delayMs: 1000,
  timeout: 10000,
  userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
};
