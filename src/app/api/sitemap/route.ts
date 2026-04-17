import { getAllPublishedSlugs } from "@/db/queries/posts";
import { CATEGORIES } from "@/lib/constants";
import { escapeXml } from "@/lib/utils";
import { env } from "@/lib/env";

export const dynamic = "force-dynamic";

export async function GET() {
  const appUrl = env().NEXT_PUBLIC_APP_URL;
  const slugs = await getAllPublishedSlugs();

  const postUrls = slugs
    .map(
      (s) => `
  <url>
    <loc>${appUrl}/roast/${escapeXml(s.slug)}</loc>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
  </url>`
    )
    .join("\n");

  const categoryUrls = CATEGORIES.filter((c) => c.slug !== "all")
    .map(
      (c) => `
  <url>
    <loc>${appUrl}/category/${c.slug}</loc>
    <changefreq>weekly</changefreq>
    <priority>0.6</priority>
  </url>`
    )
    .join("\n");

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${appUrl}</loc>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>
  ${categoryUrls}
  ${postUrls}
</urlset>`;

  return new Response(sitemap, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
