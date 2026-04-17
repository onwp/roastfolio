import { SaasLandingPageScraper } from "./saaslandingpage";
import { GodlyWebsiteScraper } from "./landingfolio";
import { LapaNinjaScraper } from "./lapa-ninja";
import type { BaseScraper } from "./base-scraper";
import type { ScraperConfig } from "./types";

export type { ScrapedSite, ScrapeResult, ScraperConfig } from "./types";
export { BaseScraper } from "./base-scraper";

const SCRAPERS: Record<
  string,
  new (config?: Partial<ScraperConfig>) => BaseScraper
> = {
  "saaslandingpage.com": SaasLandingPageScraper,
  "godly.website": GodlyWebsiteScraper,
  "lapa.ninja": LapaNinjaScraper,
};

export function getScraper(
  source: string,
  config?: Partial<ScraperConfig>
): BaseScraper | null {
  const ScraperClass = SCRAPERS[source];
  if (!ScraperClass) return null;
  return new ScraperClass(config);
}

export function getAvailableSources(): string[] {
  return Object.keys(SCRAPERS);
}

/**
 * Source identifiers that scrapers emit on the `source` field of a
 * `ScrapedSite`. Used to whitelist incoming source strings in server actions
 * where the payload is supplied by the client.
 */
export function getAllowedScrapedSources(): Set<string> {
  return new Set(
    Object.values(SCRAPERS).map((ScraperClass) => new ScraperClass().sourceName)
  );
}
