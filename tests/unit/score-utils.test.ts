import { describe, it, expect } from "vitest";
import {
  scoreToSeverity,
  scoreToColor,
  scoreToTextColor,
  scoreToBgColor,
} from "@/lib/score-utils";

describe("scoreToSeverity", () => {
  it("returns absolute-inferno for scores 0-30", () => {
    expect(scoreToSeverity(0)).toBe("absolute-inferno");
    expect(scoreToSeverity(15)).toBe("absolute-inferno");
    expect(scoreToSeverity(30)).toBe("absolute-inferno");
  });

  it("returns heavy-roast for scores 31-50", () => {
    expect(scoreToSeverity(31)).toBe("heavy-roast");
    expect(scoreToSeverity(40)).toBe("heavy-roast");
    expect(scoreToSeverity(50)).toBe("heavy-roast");
  });

  it("returns medium-roast for scores 51-70", () => {
    expect(scoreToSeverity(51)).toBe("medium-roast");
    expect(scoreToSeverity(60)).toBe("medium-roast");
    expect(scoreToSeverity(70)).toBe("medium-roast");
  });

  it("returns mild-burn for scores 71-85", () => {
    expect(scoreToSeverity(71)).toBe("mild-burn");
    expect(scoreToSeverity(78)).toBe("mild-burn");
    expect(scoreToSeverity(85)).toBe("mild-burn");
  });

  it("returns barely-singed for scores 86-100", () => {
    expect(scoreToSeverity(86)).toBe("barely-singed");
    expect(scoreToSeverity(95)).toBe("barely-singed");
    expect(scoreToSeverity(100)).toBe("barely-singed");
  });
});

describe("scoreToColor", () => {
  it("returns red for low scores", () => {
    expect(scoreToColor(20)).toBe("#ef4444");
  });

  it("returns orange for heavy-roast scores", () => {
    expect(scoreToColor(40)).toBe("#f97316");
  });

  it("returns yellow for medium scores", () => {
    expect(scoreToColor(60)).toBe("#eab308");
  });

  it("returns green for good scores", () => {
    expect(scoreToColor(80)).toBe("#22c55e");
  });

  it("returns cyan for excellent scores", () => {
    expect(scoreToColor(95)).toBe("#06b6d4");
  });
});

describe("scoreToTextColor", () => {
  it("returns tailwind text classes for each range", () => {
    expect(scoreToTextColor(20)).toBe("text-red-500");
    expect(scoreToTextColor(40)).toBe("text-orange-500");
    expect(scoreToTextColor(60)).toBe("text-yellow-500");
    expect(scoreToTextColor(80)).toBe("text-green-500");
    expect(scoreToTextColor(95)).toBe("text-cyan-500");
  });
});

describe("scoreToBgColor", () => {
  it("returns tailwind bg classes for each range", () => {
    expect(scoreToBgColor(20)).toContain("bg-red");
    expect(scoreToBgColor(40)).toContain("bg-orange");
    expect(scoreToBgColor(60)).toContain("bg-yellow");
    expect(scoreToBgColor(80)).toContain("bg-green");
    expect(scoreToBgColor(95)).toContain("bg-cyan");
  });
});
