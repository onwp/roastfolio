import { db } from "@/db";
import { posts, sections } from "@/db/schema";
import { eq, asc } from "drizzle-orm";
import { notFound } from "next/navigation";
import { publishPost, deletePost } from "@/actions/posts";
import { isValidUUID } from "@/lib/auth";
import { EditPostForm } from "@/components/admin/edit-post-form";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function EditPostPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!isValidUUID(id)) notFound();

  let post;
  let postSections;
  try {
    const result = await db.select().from(posts).where(eq(posts.id, id)).limit(1);
    post = result[0];
    if (!post) notFound();
    postSections = await db.select().from(sections).where(eq(sections.postId, id)).orderBy(asc(sections.displayOrder));
  } catch {
    notFound();
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Edit: {post.siteName}</h1>
        <div className="flex items-center gap-3">
          {post.status === "published" ? (
            <Link href={`/roast/${post.slug}`} className="text-sm text-muted-foreground hover:text-foreground">
              Preview →
            </Link>
          ) : (
            <span className="text-sm text-muted-foreground/50" title="Publish first to preview on public site">
              Preview (draft)
            </span>
          )}
          {post.status === "draft" && (
            <form action={async () => { "use server"; await publishPost(id); }}>
              <button className="rounded-md bg-success/20 text-success px-3 py-1.5 text-sm font-medium hover:bg-success/30">
                Publish
              </button>
            </form>
          )}
          <form action={async () => { "use server"; await deletePost(id); }}>
            <button className="rounded-md bg-destructive/20 text-destructive px-3 py-1.5 text-sm font-medium hover:bg-destructive/30">
              Delete
            </button>
          </form>
        </div>
      </div>

      <EditPostForm
        post={{
          id: post.id,
          siteName: post.siteName,
          siteUrl: post.siteUrl,
          score: post.score,
          severity: post.severity,
          siteType: post.siteType,
          overallSummary: post.overallSummary,
          pros: post.pros as string[] | null,
          cons: post.cons as string[] | null,
          suggestions: post.suggestions as string[] | null,
        }}
        sections={postSections.map((s) => ({
          id: s.id,
          name: s.name,
          score: s.score,
          content: s.content,
        }))}
      />
    </div>
  );
}
