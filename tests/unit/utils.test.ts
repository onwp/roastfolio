import { describe, it, expect } from "vitest";
import { slugify, stripProtocol, formatDate } from "@/lib/utils";

describe("slugify", () => {
  it("converts text to lowercase slug", () => {
    expect(slugify("Hello World")).toBe("hello-world");
  });

  it("removes special characters", () => {
    expect(slugify("Notion's Landing Page!")).toBe("notion-s-landing-page");
  });

  it("handles multiple spaces and hyphens", () => {
    expect(slugify("foo   bar--baz")).toBe("foo-bar-baz");
  });

  it("trims leading and trailing hyphens", () => {
    expect(slugify("--hello--")).toBe("hello");
  });

  it("handles empty string with fallback", () => {
    expect(slugify("")).toMatch(/^site-[a-z0-9]+$/);
  });
});

describe("stripProtocol", () => {
  it("strips https://", () => {
    expect(stripProtocol("https://notion.so")).toBe("notion.so");
  });

  it("strips http://", () => {
    expect(stripProtocol("http://example.com")).toBe("example.com");
  });

  it("strips trailing slash", () => {
    expect(stripProtocol("https://linear.app/")).toBe("linear.app");
  });

  it("handles already-clean domains", () => {
    expect(stripProtocol("notion.so")).toBe("notion.so");
  });
});

describe("formatDate", () => {
  it("formats a date string", () => {
    const result = formatDate("2026-03-18");
    expect(result).toContain("Mar");
    expect(result).toContain("2026");
  });

  it("formats a Date object", () => {
    const result = formatDate(new Date("2026-01-15"));
    expect(result).toContain("Jan");
    expect(result).toContain("2026");
  });
});
