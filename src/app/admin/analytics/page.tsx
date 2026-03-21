import { getPipelineStats } from "@/db/queries/analytics";
import { getTopPostsByViews, getAverageScore } from "@/db/queries/posts";
import { ScoreBadge } from "@/components/roast/score-badge";

export const dynamic = "force-dynamic";

export default async function AnalyticsPage() {
  let pipeline = { total: 0, published: 0, queued: 0, failed: 0, successRate: 0 };
  let avgScore = 0;
  let topPosts: Awaited<ReturnType<typeof getTopPostsByViews>> = [];

  try {
    [pipeline, avgScore, topPosts] = await Promise.all([
      getPipelineStats(),
      getAverageScore(),
      getTopPostsByViews(20),
    ]);
  } catch {
    // DB not connected
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Analytics</h1>
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-8">
        {[
          { label: "Total Posts", value: pipeline.total },
          { label: "Published", value: pipeline.published },
          { label: "Avg Score", value: avgScore || "—" },
          { label: "Success Rate", value: `${pipeline.successRate}%` },
        ].map((stat) => (
          <div key={stat.label} className="rounded-lg border border-border bg-card p-6">
            <p className="text-sm text-muted-foreground">{stat.label}</p>
            <p className="mt-1 text-3xl font-bold font-mono">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="rounded-lg border border-border bg-card">
        <div className="border-b border-border px-6 py-4">
          <h2 className="text-lg font-semibold">Top Posts by Views</h2>
        </div>
        {topPosts.length === 0 ? (
          <div className="p-6 text-center text-sm text-muted-foreground">
            No published posts yet.
          </div>
        ) : (
          <div className="divide-y divide-border">
            {topPosts.map((post, i) => (
              <div key={post.id} className="flex items-center justify-between px-6 py-3">
                <div className="flex items-center gap-3">
                  <span className="text-xs text-muted-foreground w-6">#{i + 1}</span>
                  <ScoreBadge score={post.score} size="sm" />
                  <div>
                    <div className="text-sm font-medium">{post.siteName}</div>
                    <div className="text-xs text-muted-foreground">{post.siteUrl}</div>
                  </div>
                </div>
                <div className="text-sm font-mono">{post.viewCount} views</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
