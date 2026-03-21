export const SITE_TYPES = [
  "saas",
  "ecommerce",
  "portfolio",
  "agency",
  "blog",
  "landing-page",
] as const;

export type SiteType = (typeof SITE_TYPES)[number];

export const SEVERITIES = [
  "barely-singed",
  "mild-burn",
  "medium-roast",
  "heavy-roast",
  "absolute-inferno",
] as const;

export type Severity = (typeof SEVERITIES)[number];

export const SEVERITY_LABELS: Record<Severity, string> = {
  "barely-singed": "Barely Singed",
  "mild-burn": "Mild Burn",
  "medium-roast": "Medium Roast",
  "heavy-roast": "Heavy Roast",
  "absolute-inferno": "Absolute Inferno",
};

export const CATEGORIES = [
  { name: "All", slug: "all" },
  { name: "SaaS", slug: "saas" },
  { name: "E-commerce", slug: "ecommerce" },
  { name: "Portfolio", slug: "portfolio" },
  { name: "Agency", slug: "agency" },
  { name: "Landing Page", slug: "landing-page" },
  { name: "Blog", slug: "blog" },
] as const;

export const POST_STATUSES = ["draft", "published", "failed"] as const;
export type PostStatus = (typeof POST_STATUSES)[number];

export const QUEUE_STATUSES = [
  "pending",
  "screenshotting",
  "analyzing",
  "generating",
  "complete",
  "failed",
] as const;
export type QueueStatus = (typeof QUEUE_STATUSES)[number];
