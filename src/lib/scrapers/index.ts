import { SaasLandingPageScraper } from "./saaslandingpage";
import { LandingfolioScraper } from "./landingfolio";
import { LapaNinjaScraper } from "./lapa-ninja";
import type { BaseScraper } from "./base-scraper";
import type { ScraperConfig } from "./types";

export type { ScrapedSite, ScrapeResult, ScraperConfig } from "./types";

const SCRAPERS: Record<string, new (config?: Partial<ScraperConfig>) => BaseScraper> = {
  "saaslandingpage.com": SaasLandingPageScraper,
  "landingfolio.com": LandingfolioScraper,
  "lapa.ninja": LapaNinjaScraper,
};

export function getScraper(source: string, config?: Partial<ScraperConfig>): BaseScraper | null {
  const ScraperClass = SCRAPERS[source];
  if (!ScraperClass) return null;
  return new ScraperClass(config);
}

export function getAvailableSources(): string[] {
  return Object.keys(SCRAPERS);
}
