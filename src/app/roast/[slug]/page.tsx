import Link from "next/link";
import { ScoreBadge } from "@/components/roast/score-badge";
import { SeverityBadge } from "@/components/roast/severity-badge";
import { Header } from "@/components/shared/header";
import { Footer } from "@/components/shared/footer";
import { JsonLd } from "@/components/shared/json-ld";
import {
  getPostBySlug,
  getPostSections,
  getAllPublishedSlugs,
  getRelatedPosts,
  incrementViewCount,
} from "@/db/queries/posts";
import { formatDate } from "@/lib/utils";
import type { Severity } from "@/lib/constants";
import type { Metadata } from "next";

export async function generateStaticParams() {
  try {
    const slugs = await getAllPublishedSlugs();
    return slugs.map((s) => ({ slug: s.slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug).catch(() => null);

  if (!post || post.status !== "published") return { title: "Roast Not Found" };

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

  let dbPost: Awaited<ReturnType<typeof getPostBySlug>> | null = null;
  let dbAvailable = true;
  try {
    dbPost = await getPostBySlug(slug);
  } catch {
    dbAvailable = false;
  }

  if (!dbPost && dbAvailable) {
    const { notFound } = await import("next/navigation");
    notFound();
  }
  const post = dbPost ?? SAMPLE_ROAST;
  const postSections = dbPost
    ? await getPostSections(dbPost.id).catch(() => SAMPLE_ROAST.sections)
    : SAMPLE_ROAST.sections;
  const relatedPosts = dbPost
    ? await getRelatedPosts(slug, dbPost.siteType).catch(() => [])
    : [];

  if (dbPost) {
    incrementViewCount(dbPost.id).catch(() => {});
  }

  const jsonLdData = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: `${post.siteName} Design Roast — Score: ${post.score}/100`,
    description: post.overallSummary.slice(0, 160),
    author: { "@type": "Organization", name: "RoastFolio" },
    datePublished: post.publishedAt
      ? new Date(post.publishedAt).toISOString()
      : new Date(post.createdAt).toISOString(),
    publisher: { "@type": "Organization", name: "RoastFolio" },
  };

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

          {/* Score Hero */}
          <div className="text-center mb-10">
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
              {post.publishedAt
                ? formatDate(post.publishedAt)
                : formatDate(post.createdAt)}
            </p>
          </div>

          {/* Full-page screenshot placeholder */}
          <div className="rounded-lg border border-border bg-muted/50 h-64 flex items-center justify-center text-muted-foreground text-sm mb-10">
            Full-page screenshot will appear here
          </div>

          {/* Overall Summary */}
          <section className="mb-10">
            <h2 className="text-xl font-bold mb-4">Overall Summary</h2>
            <p className="text-muted-foreground leading-relaxed">
              {post.overallSummary}
            </p>
          </section>

          {/* Section-by-section */}
          {postSections.map((section, i) => (
            <section key={i} className="mb-10">
              <div className="flex items-center gap-3 mb-4">
                <h2 className="text-xl font-bold">{section.name}</h2>
                {section.score != null && (
                  <ScoreBadge score={section.score} size="sm" />
                )}
              </div>
              <div className="rounded-lg border border-border bg-muted/50 h-40 flex items-center justify-center text-muted-foreground text-sm mb-4">
                {section.name} screenshot
              </div>
              <p className="text-muted-foreground leading-relaxed">
                {section.content}
              </p>
            </section>
          ))}

          {/* Pros & Cons */}
          <div className="grid sm:grid-cols-2 gap-6 mb-10">
            <div>
              <h2 className="text-xl font-bold mb-4 text-success">Pros</h2>
              <ul className="space-y-2">
                {((post.pros as string[] | null) ?? []).map((pro, i) => (
                  <li
                    key={i}
                    className="flex gap-2 text-sm text-muted-foreground"
                  >
                    <span className="text-success shrink-0">✓</span>
                    {pro}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="text-xl font-bold mb-4 text-destructive">Cons</h2>
              <ul className="space-y-2">
                {((post.cons as string[] | null) ?? []).map((con, i) => (
                  <li
                    key={i}
                    className="flex gap-2 text-sm text-muted-foreground"
                  >
                    <span className="text-destructive shrink-0">✗</span>
                    {con}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Suggestions */}
          <section className="mb-10">
            <h2 className="text-xl font-bold mb-4">Improvement Suggestions</h2>
            <ol className="space-y-2 list-decimal list-inside">
              {((post.suggestions as string[] | null) ?? []).map((suggestion, i) => (
                <li key={i} className="text-sm text-muted-foreground">
                  {suggestion}
                </li>
              ))}
            </ol>
          </section>

          {/* AI Disclosure */}
          <div className="rounded-lg border border-border bg-muted/30 p-4 mb-10">
            <p className="text-xs text-muted-foreground">
              This analysis was generated by AI and focuses on design patterns,
              UX conventions, and conversion best practices. It represents an
              automated assessment, not a subjective opinion.
            </p>
          </div>

          {/* Share */}
          <div className="flex items-center justify-center gap-4 text-sm text-muted-foreground mb-10">
            <a
              href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(`${post.siteName} got a ${post.score}/100 on RoastFolio`)}&url=${encodeURIComponent(`${process.env.NEXT_PUBLIC_APP_URL || ""}/roast/${slug}`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-foreground transition-colors"
            >
              Share on X
            </a>
            <span>·</span>
            <a
              href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(`${process.env.NEXT_PUBLIC_APP_URL || ""}/roast/${slug}`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-foreground transition-colors"
            >
              Share on LinkedIn
            </a>
          </div>

          {/* Related Roasts */}
          {relatedPosts && relatedPosts.length > 0 && (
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
          )}
        </article>
      </main>

      <Footer />
    </div>
  );
}

const SAMPLE_ROAST = {
  id: "sample",
  siteName: "Notion",
  siteUrl: "notion.so",
  score: 41,
  severity: "heavy-roast",
  siteType: "saas",
  publishedAt: new Date("2026-03-18"),
  createdAt: new Date("2026-03-18"),
  overallSummary:
    "Notion's landing page is a masterclass in trying to say everything at once and ending up saying nothing. With 4 competing CTAs, a hero headline that could belong to any productivity app, and a navigation bar that's basically a table of contents for a novel nobody asked to read — this page commits every sin in the conversion playbook while somehow still looking clean enough to get away with it.",
  pros: [
    "Clean, minimal visual design with excellent whitespace",
    "Testimonials section is genuinely well-executed with real names and companies",
    "Page load performance is excellent — sub-2-second LCP",
  ],
  cons: [
    "Hero headline is vague and undifferentiated",
    "4 competing CTAs above the fold create decision paralysis",
    "Mega-menu navigation is overly complex for the user's primary goal",
  ],
  suggestions: [
    "Reduce hero CTAs to one primary action — 'Get Notion Free'",
    "Move social proof (customer logos) above the fold",
    "Simplify navigation to 5 items max — hide the rest under a 'More' menu",
    "Make the pricing page link prominent — users who want to pay shouldn't have to hunt",
  ],
  sections: [
    { name: "Hero Section", score: 35, content: "Your hero headline is fighting 4 competing CTAs for attention." },
    { name: "Navigation", score: 52, content: "A mega-menu this dense belongs in 2015." },
    { name: "CTA Strategy", score: 28, content: "Four CTAs above the fold. This isn't a call to action — it's a call to confusion." },
  ],
};
