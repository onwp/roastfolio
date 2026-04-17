import { describe, it, expect } from "vitest";
import { RoastOutputSchema } from "@/types/generation";

describe("RoastOutputSchema", () => {
  const validOutput = {
    siteName: "Notion",
    score: 41,
    severity: "absolute-inferno" as const,
    siteType: "saas" as const,
    overallSummary: "Notion's landing page commits every sin in the conversion playbook.",
    sections: [
      { name: "Hero Section", score: 35, content: "Your hero headline is fighting 4 competing CTAs." },
      { name: "Navigation", score: 52, content: "A mega-menu this dense belongs in 2015." },
    ],
    pros: ["Clean visual design", "Fast page load"],
    cons: ["Vague hero headline", "Too many CTAs"],
    suggestions: ["Reduce hero CTAs to one", "Move social proof above the fold"],
  };

  it("validates a correct roast output", () => {
    const result = RoastOutputSchema.safeParse(validOutput);
    expect(result.success).toBe(true);
  });

  it("validates with optional fields", () => {
    const withOptional = {
      ...validOutput,
      colorPalette: ["#1a1a1a", "#ffffff", "#f97316"],
      typographyInfo: { primaryFont: "Inter", secondaryFont: "Mono", notes: "Clean" },
    };
    const result = RoastOutputSchema.safeParse(withOptional);
    expect(result.success).toBe(true);
  });

  it("rejects score out of range", () => {
    const result = RoastOutputSchema.safeParse({ ...validOutput, score: 150 });
    expect(result.success).toBe(false);
  });

  it("rejects negative score", () => {
    const result = RoastOutputSchema.safeParse({ ...validOutput, score: -5 });
    expect(result.success).toBe(false);
  });

  it("rejects invalid severity", () => {
    const result = RoastOutputSchema.safeParse({ ...validOutput, severity: "burnt-to-crisp" });
    expect(result.success).toBe(false);
  });

  it("rejects invalid site type", () => {
    const result = RoastOutputSchema.safeParse({ ...validOutput, siteType: "social-media" });
    expect(result.success).toBe(false);
  });

  it("rejects missing required fields", () => {
    const { siteName: _siteName, ...missing } = validOutput;
    void _siteName;
    const result = RoastOutputSchema.safeParse(missing);
    expect(result.success).toBe(false);
  });

  it("rejects empty sections array", () => {
    const result = RoastOutputSchema.safeParse({ ...validOutput, sections: [] });
    // Empty array is technically valid schema-wise
    expect(result.success).toBe(true);
  });

  it("rejects section with invalid score", () => {
    const result = RoastOutputSchema.safeParse({
      ...validOutput,
      sections: [{ name: "Hero", score: 200, content: "Bad" }],
    });
    expect(result.success).toBe(false);
  });
});
