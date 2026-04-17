import { describe, it, expect } from "vitest";
import { escapeHtml, isValidDomain, isValidUUID } from "@/lib/auth";

describe("isValidUUID", () => {
  it("accepts a canonical v4 UUID", () => {
    expect(isValidUUID("550e8400-e29b-41d4-a716-446655440000")).toBe(true);
  });

  it("is case-insensitive", () => {
    expect(isValidUUID("550E8400-E29B-41D4-A716-446655440000")).toBe(true);
  });

  it("rejects a non-UUID string", () => {
    expect(isValidUUID("not-a-uuid")).toBe(false);
  });

  it("rejects UUIDs with stray content", () => {
    expect(isValidUUID("550e8400-e29b-41d4-a716-446655440000 ")).toBe(false);
    expect(isValidUUID("'; DROP TABLE posts;--")).toBe(false);
  });
});

describe("escapeHtml", () => {
  it("escapes all five dangerous characters", () => {
    expect(escapeHtml(`<b>"5 > 3 & false</b> ' `)).toBe(
      "&lt;b&gt;&quot;5 &gt; 3 &amp; false&lt;/b&gt; &#39; "
    );
  });

  it("is a no-op on safe text", () => {
    expect(escapeHtml("Hello, world")).toBe("Hello, world");
  });
});

describe("isValidDomain", () => {
  it.each([
    "example.com",
    "notion.so",
    "linear.app",
    "sub.domain.example.com",
    "foo-bar.co.uk",
  ])("accepts %s", (d) => expect(isValidDomain(d)).toBe(true));

  it.each([
    "",
    "no-dot",
    "localhost",
    "127.0.0.1",
    "10.0.0.1",
    "192.168.0.1",
    "169.254.169.254",
    "::1",
    "[::1]",
    "2130706433",
    "0x7f000001",
    "0177.0.0.1",
    "metadata.google.internal",
    "something.internal",
    "something.local",
    " spaces in name.com",
    "has..dot.com",
    ".leading.dot",
    "-leading.hyphen",
  ])("rejects %s", (d) => expect(isValidDomain(d)).toBe(false));
});
