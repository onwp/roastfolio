import { getPublishedPosts } from "@/db/queries/posts";
import { escapeXml } from "@/lib/utils";
import { env } from "@/lib/env";

export const dynamic = "force-dynamic";

export async function GET() {
  const appUrl = env().NEXT_PUBLIC_APP_URL;
  const posts = await getPublishedPosts({ sort: "date-desc", limit: 50 });

  const items = posts
    .map(
      (post) => `
    <entry>
      <title>${escapeXml(post.siteName)} Design Roast — Score: ${post.score}/100</title>
      <link href="${appUrl}/roast/${escapeXml(post.slug)}" rel="alternate"/>
      <id>${appUrl}/roast/${escapeXml(post.slug)}</id>
      <updated>${(post.publishedAt ?? post.createdAt).toISOString()}</updated>
      <summary>${escapeXml(post.overallSummary.slice(0, 300))}</summary>
    </entry>`
    )
    .join("\n");

  const feed = `<?xml version="1.0" encoding="UTF-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <title>RoastFolio — Brutally Honest Design Roasts</title>
  <subtitle>The honest design feedback nobody else will give you.</subtitle>
  <link href="${appUrl}/api/feed" rel="self"/>
  <link href="${appUrl}" rel="alternate"/>
  <id>${appUrl}</id>
  <updated>${new Date().toISOString()}</updated>
  ${items}
</feed>`;

  return new Response(feed, {
    headers: {
      "Content-Type": "application/atom+xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
