import { ImageResponse } from "next/og";
import { getPostBySlug } from "@/db/queries/posts";
import { scoreToColor } from "@/lib/score-utils";
import { SEVERITY_LABELS, type Severity } from "@/lib/constants";

export const runtime = "nodejs";
export const alt = "RoastFolio Design Roast";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OgImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  let siteName = "Unknown Site";
  let score = 50;
  let severity: Severity = "medium-roast";

  try {
    const post = await getPostBySlug(slug);
    if (post) {
      siteName = post.siteName;
      score = post.score;
      severity = post.severity as Severity;
    }
  } catch {
    // Use defaults
  }

  const color = scoreToColor(score);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#0a0a0b",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        {/* Logo */}
        <div
          style={{
            position: "absolute",
            top: 40,
            left: 60,
            display: "flex",
            fontSize: 28,
            fontWeight: 700,
          }}
        >
          <span style={{ color: "#f97316" }}>roast</span>
          <span style={{ color: "#fafafa" }}>folio</span>
        </div>

        {/* Score */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: 160,
            height: 160,
            borderRadius: "50%",
            border: `4px solid ${color}`,
            color: color,
            fontSize: 72,
            fontWeight: 800,
            fontFamily: "monospace",
            marginBottom: 24,
          }}
        >
          {score}
        </div>

        {/* Site name */}
        <div
          style={{
            fontSize: 48,
            fontWeight: 700,
            color: "#fafafa",
            marginBottom: 12,
          }}
        >
          {siteName}
        </div>

        {/* Severity */}
        <div
          style={{
            fontSize: 20,
            fontWeight: 600,
            color: color,
            textTransform: "uppercase",
            letterSpacing: "0.1em",
          }}
        >
          {SEVERITY_LABELS[severity]}
        </div>
      </div>
    ),
    { ...size }
  );
}
