import { z } from "zod";

export const RoastOutputSchema = z.object({
  siteName: z.string(),
  score: z.number().min(0).max(100),
  severity: z.enum([
    "barely-singed",
    "mild-burn",
    "medium-roast",
    "heavy-roast",
    "absolute-inferno",
  ]),
  siteType: z.enum([
    "saas",
    "ecommerce",
    "portfolio",
    "agency",
    "blog",
    "landing-page",
  ]),
  overallSummary: z.string(),
  sections: z.array(
    z.object({
      name: z.string(),
      score: z.number().min(0).max(100),
      content: z.string(),
    })
  ),
  pros: z.array(z.string()),
  cons: z.array(z.string()),
  suggestions: z.array(z.string()),
  colorPalette: z.array(z.string()).optional(),
  typographyInfo: z
    .object({
      primaryFont: z.string().optional(),
      secondaryFont: z.string().optional(),
      notes: z.string().optional(),
    })
    .optional(),
});

export type RoastOutput = z.infer<typeof RoastOutputSchema>;
