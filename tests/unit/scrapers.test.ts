import { describe, it, expect } from "vitest";
import {
  getAvailableSources,
  getAllowedScrapedSources,
  getScraper,
} from "@/lib/scrapers";

describe("scrapers index", () => {
  it("lists the three registered scraper sources", () => {
    const sources = getAvailableSources();
    expect(sources).toContain("saaslandingpage.com");
    expect(sources).toContain("godly.website");
    expect(sources).toContain("lapa.ninja");
  });

  it("constructs a scraper for a known source", () => {
    const scraper = getScraper("saaslandingpage.com");
    expect(scraper).not.toBeNull();
    expect(scraper!.sourceName).toBe("seed-saaslandingpage");
  });

  it("returns null for an unknown source", () => {
    expect(getScraper("some-random-site.com")).toBeNull();
  });

  it("returns allowed scraped sources matching each scraper's sourceName", () => {
    const allowed = getAllowedScrapedSources();
    // Regression: previously this set was built as `seed-${host}` which
    // didn't match the scrapers' actual sourceName values. Every scraped
    // source must appear in the allow-list so the seed action doesn't
    // collapse them into "seed-unknown".
    for (const host of getAvailableSources()) {
      const scraper = getScraper(host);
      expect(scraper).not.toBeNull();
      expect(allowed.has(scraper!.sourceName)).toBe(true);
    }
  });
});
