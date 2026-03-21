import { db } from "@/db";
import { posts } from "@/db/schema";
import { desc } from "drizzle-orm";
import { ScoreBadge } from "@/components/roast/score-badge";
import { PostDeleteButton, PostPublishButton, PostUnpublishButton } from "@/components/admin/post-actions";
import Link from "next/link";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function PublishedPage() {
  let allPosts: (typeof posts.$inferSelect)[] = [];
  try {
    allPosts = await db.select().from(posts).orderBy(desc(posts.createdAt));
  } catch {
    // DB not connected
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">All Posts ({allPosts.length})</h1>
      <div className="rounded-lg border border-border bg-card">
        {allPosts.length === 0 ? (
          <div className="p-6 text-center text-sm text-muted-foreground">
            No posts yet.
          </div>
        ) : (
          <div className="divide-y divide-border">
            {allPosts.map((post) => (
              <div
                key={post.id}
                className="flex items-center justify-between px-6 py-3"
              >
                <div className="flex items-center gap-3">
                  <ScoreBadge score={post.score} size="sm" />
                  <div>
                    <div className="text-sm font-medium">{post.siteName}</div>
                    <div className="text-xs text-muted-foreground">
                      {post.siteUrl} · {post.siteType} ·{" "}
                      {formatDate(post.createdAt)} · {post.viewCount} views
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span
                    className={`text-xs font-medium px-2 py-0.5 rounded-full capitalize ${
                      post.status === "published"
                        ? "bg-green-500/10 text-green-400"
                        : post.status === "failed"
                          ? "bg-red-500/10 text-red-400"
                          : "bg-yellow-500/10 text-yellow-400"
                    }`}
                  >
                    {post.status}
                  </span>
                  {post.status === "published" ? (
                    <Link
                      href={`/roast/${post.slug}`}
                      className="text-xs text-muted-foreground hover:text-foreground"
                    >
                      View
                    </Link>
                  ) : (
                    <Link
                      href={`/admin/posts/${post.id}/edit`}
                      className="text-xs text-muted-foreground hover:text-foreground"
                    >
                      View
                    </Link>
                  )}
                  <Link
                    href={`/admin/posts/${post.id}/edit`}
                    className="text-xs text-accent hover:underline"
                  >
                    Edit
                  </Link>
                  {post.status === "draft" && (
                    <PostPublishButton postId={post.id} />
                  )}
                  {post.status === "published" && (
                    <PostUnpublishButton postId={post.id} />
                  )}
                  <PostDeleteButton postId={post.id} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
