import Link from "next/link";
import { getDashboardStats } from "@/db/queries/analytics";
import { getPublishedPosts } from "@/db/queries/posts";
import { ScoreBadge } from "@/components/roast/score-badge";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  let stats = { publishedCount: 0, queueCount: 0, failedCount: 0, totalViews: 0 };
  let recentPosts: Awaited<ReturnType<typeof getPublishedPosts>> = [];

  try {
    stats = await getDashboardStats();
    recentPosts = await getPublishedPosts({ limit: 10 });
  } catch {
    // DB not connected
  }

  const statCards = [
    { label: "Published", value: stats.publishedCount, icon: "📰" },
    { label: "In Queue", value: stats.queueCount, icon: "📋" },
    { label: "Failed", value: stats.failedCount, icon: "❌" },
    { label: "Total Views", value: stats.totalViews, icon: "👁️" },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Dashboard</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {statCards.map((stat) => (
          <div key={stat.label} className="rounded-lg border border-border bg-card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
                <p className="mt-1 text-3xl font-bold font-mono">{stat.value}</p>
              </div>
              <span className="text-2xl">{stat.icon}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="rounded-lg border border-border bg-card">
        <div className="border-b border-border px-6 py-4">
          <h2 className="text-lg font-semibold">Recent Roasts</h2>
        </div>
        {recentPosts.length === 0 ? (
          <div className="p-6 text-center text-sm text-muted-foreground">
            No roasts yet. Go to{" "}
            <Link href="/admin/new" className="text-accent hover:underline">New Roast</Link>{" "}
            to generate your first.
          </div>
        ) : (
          <div className="divide-y divide-border">
            {recentPosts.map((post) => (
              <div key={post.id} className="flex items-center justify-between px-6 py-3">
                <div className="flex items-center gap-3">
                  <ScoreBadge score={post.score} size="sm" />
                  <div>
                    <div className="text-sm font-medium">{post.siteName}</div>
                    <div className="text-xs text-muted-foreground">{post.siteUrl}</div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-xs text-muted-foreground capitalize">{post.status}</span>
                  <Link
                    href={`/admin/posts/${post.id}/edit`}
                    className="text-xs text-accent hover:underline"
                  >
                    Edit
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
