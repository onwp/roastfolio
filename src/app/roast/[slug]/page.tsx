import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ScoreBadge } from "@/components/roast/score-badge";
import { SeverityBadge } from "@/components/roast/severity-badge";
import { Header } from "@/components/shared/header";
import { Footer } from "@/components/shared/footer";
import { JsonLd } from "@/components/shared/json-ld";
import {
  getPostBySlug,
  getPostSections,
  getPostScreenshots,
  getAllPublishedSlugs,
  getRelatedPosts,
  incrementViewCount,
} from "@/db/queries/posts";
import { formatDate } from "@/lib/utils";
import type { Severity } from "@/lib/constants";
import { env } from "@/lib/env";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export async function generateStaticParams() {
  // Build-time hint only. The page is `force-dynamic`, so returning an empty
  // list when the DB is unreachable (cold build, no migrations yet) is safe —
  // every route still renders on demand.
  try {
    const slugs = await getAllPublishedSlugs();
    return slugs.map((s) => ({ slug: s.slug }));
  } catch (err) {
    console.warn("generateStaticParams: DB unavailable, skipping:", err);
    return [];
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) return { title: "Roast Not Found" };

  return {
    title: `${post.siteName} Design Roast — Score: ${post.score}/100`,
    description: post.overallSummary.slice(0, 160),
    openGraph: {
      title: `${post.siteName} got a ${post.score}/100 on RoastFolio`,
      description: post.overallSummary.slice(0, 160),
      type: "article",
      publishedTime: post.publishedAt?.toISOString(),
    },
  };
}

export default async function RoastPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const post = await getPostBySlug(slug);
  if (!post) notFound();

  const [postSections, postScreenshots, relatedPosts] = await Promise.all([
    getPostSections(post.id),
    getPostScreenshots(post.id),
    getRelatedPosts(slug, post.siteType),
  ]);

  // Fire-and-forget view count bump. Failures shouldn't block rendering and
  // losing an occasional view to a DB hiccup is acceptable.
  void incrementViewCount(post.id).catch((err) => {
    console.warn("incrementViewCount failed:", err);
  });

  const heroShot =
    postScreenshots.find(
      (s) => s.sectionId === null && s.viewport === "desktop"
    ) ??
    postScreenshots.find((s) => s.sectionId === null) ??
    postScreenshots[0] ??
    null;

  const sectionScreenshots = new Map<string, (typeof postScreenshots)[number]>();
  for (const shot of postScreenshots) {
    if (shot.sectionId && !sectionScreenshots.has(shot.sectionId)) {
      sectionScreenshots.set(shot.sectionId, shot);
    }
  }

  const appUrl = env().NEXT_PUBLIC_APP_URL;
  const shareUrl = `${appUrl}/roast/${slug}`;

  const jsonLdData = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: `${post.siteName} Design Roast — Score: ${post.score}/100`,
    description: post.overallSummary.slice(0, 160),
    author: { "@type": "Organization", name: "RoastFolio" },
    datePublished: (post.publishedAt ?? post.createdAt).toISOString(),
    publisher: { "@type": "Organization", name: "RoastFolio" },
    image: heroShot?.r2Url,
  };

  const pros = post.pros ?? [];
  const cons = post.cons ?? [];
  const suggestions = post.suggestions ?? [];

  return (
    <div className="flex min-h-screen flex-col">
      <Header />

      <main className="flex-1">
        <JsonLd data={jsonLdData} />

        <article className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-8">
          <Link
            href="/"
            className="text-sm text-muted-foreground hover:text-foreground transition-colors mb-6 inline-block"
          >
            ← Back to Gallery
          </Link>

          <header className="text-center mb-10">
            <h1 className="text-3xl font-bold mb-1">{post.siteName}</h1>
            <p className="text-muted-foreground font-mono text-sm mb-4">
              {post.siteUrl}
            </p>
            <div className="flex items-center justify-center gap-4 mb-3">
              <ScoreBadge score={post.score} size="lg" />
            </div>
            <SeverityBadge severity={post.severity as Severity} />
            <p className="mt-3 text-xs text-muted-foreground">
              <span className="capitalize">{post.siteType}</span> ·{" "}
              {formatDate(post.publishedAt ?? post.createdAt)}
            </p>
          </header>

          {heroShot ? (
            <figure className="mb-10">
              <div className="relative w-full overflow-hidden rounded-lg border border-border bg-muted/40">
                <Image
                  src={heroShot.r2Url}
                  alt={heroShot.altText ?? `${post.siteName} full-page screenshot`}
                  width={heroShot.width}
                  height={heroShot.height}
                  sizes="(min-width: 768px) 768px, 100vw"
                  className="h-auto w-full"
                  priority
                />
              </div>
            </figure>
          ) : null}

          <section className="mb-10">
            <h2 className="text-xl font-bold mb-4">Overall Summary</h2>
            <p className="text-muted-foreground leading-relaxed">
              {post.overallSummary}
            </p>
          </section>

          {postSections.map((section) => {
            const shot = sectionScreenshots.get(section.id);
            return (
              <section key={section.id} className="mb-10">
                <div className="flex items-center gap-3 mb-4">
                  <h2 className="text-xl font-bold">{section.name}</h2>
                  {section.score != null && (
                    <ScoreBadge score={section.score} size="sm" />
                  )}
                </div>
                {shot ? (
                  <div className="relative w-full overflow-hidden rounded-lg border border-border bg-muted/40 mb-4">
                    <Image
                      src={shot.r2Url}
                      alt={shot.altText ?? `${post.siteName} ${section.name}`}
                      width={shot.width}
                      height={shot.height}
                      sizes="(min-width: 768px) 768px, 100vw"
                      className="h-auto w-full"
                    />
                  </div>
                ) : null}
                <p className="text-muted-foreground leading-relaxed">
                  {section.content}
                </p>
              </section>
            );
          })}

          <div className="grid sm:grid-cols-2 gap-6 mb-10">
            <div>
              <h2 className="text-xl font-bold mb-4 text-success">Pros</h2>
              <ul className="space-y-2">
                {pros.map((pro, i) => (
                  <li
                    key={`pro-${i}`}
                    className="flex gap-2 text-sm text-muted-foreground"
                  >
                    <span className="text-success shrink-0" aria-hidden>
                      ✓
                    </span>
                    {pro}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="text-xl font-bold mb-4 text-destructive">Cons</h2>
              <ul className="space-y-2">
                {cons.map((con, i) => (
                  <li
                    key={`con-${i}`}
                    className="flex gap-2 text-sm text-muted-foreground"
                  >
                    <span className="text-destructive shrink-0" aria-hidden>
                      ✗
                    </span>
                    {con}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {suggestions.length > 0 ? (
            <section className="mb-10">
              <h2 className="text-xl font-bold mb-4">Improvement Suggestions</h2>
              <ol className="space-y-2 list-decimal list-inside">
                {suggestions.map((suggestion, i) => (
                  <li
                    key={`sugg-${i}`}
                    className="text-sm text-muted-foreground"
                  >
                    {suggestion}
                  </li>
                ))}
              </ol>
            </section>
          ) : null}

          <div className="rounded-lg border border-border bg-muted/30 p-4 mb-10">
            <p className="text-xs text-muted-foreground">
              This analysis was generated by AI and focuses on design patterns,
              UX conventions, and conversion best practices. It represents an
              automated assessment, not a subjective opinion.
            </p>
          </div>

          <div className="flex items-center justify-center gap-4 text-sm text-muted-foreground mb-10">
            <a
              href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(
                `${post.siteName} got a ${post.score}/100 on RoastFolio`
              )}&url=${encodeURIComponent(shareUrl)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-foreground transition-colors"
            >
              Share on X
            </a>
            <span aria-hidden>·</span>
            <a
              href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
                shareUrl
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-foreground transition-colors"
            >
              Share on LinkedIn
            </a>
          </div>

          {relatedPosts.length > 0 ? (
            <section>
              <h2 className="text-xl font-bold mb-4">Related Roasts</h2>
              <div className="grid sm:grid-cols-2 gap-4">
                {relatedPosts.map((related) => (
                  <Link
                    key={related.id}
                    href={`/roast/${related.slug}`}
                    className="rounded-lg border border-border bg-card p-4 hover:border-accent/30 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <ScoreBadge score={related.score} size="sm" />
                      <div>
                        <div className="font-semibold text-sm">
                          {related.siteName}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {related.siteUrl}
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          ) : null}
        </article>
      </main>

      <Footer />
    </div>
  );
}
