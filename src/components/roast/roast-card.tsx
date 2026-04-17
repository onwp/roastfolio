import Link from "next/link";
import Image from "next/image";
import { ScoreBadge } from "@/components/roast/score-badge";
import { SeverityBadge } from "@/components/roast/severity-badge";
import type { Severity } from "@/lib/constants";

export interface RoastCardData {
  id: string;
  slug: string;
  siteName: string;
  siteUrl: string;
  score: number;
  severity: string;
  siteType: string;
  thumbnails: Array<{ url: string; alt: string; width: number; height: number }>;
}

/**
 * Gallery card for a single roast. Kept as a server component so thumbnails
 * are streamed as part of the initial HTML and `next/image` can emit the
 * right `srcset` for the grid breakpoints.
 */
export function RoastCard({ roast }: { roast: RoastCardData }) {
  return (
    <Link
      href={`/roast/${roast.slug}`}
      aria-label={`View roast of ${roast.siteName}, score ${roast.score} out of 100`}
      className="flex flex-col sm:flex-row gap-4 sm:gap-6 rounded-lg border border-border bg-card p-4 hover:border-accent/30 transition-colors group"
    >
      <div className="flex flex-row sm:flex-col items-center gap-3 shrink-0 w-full sm:w-32">
        <div
          aria-hidden
          className="h-8 w-8 rounded-full bg-muted flex items-center justify-center text-xs font-bold text-muted-foreground"
        >
          {roast.siteName?.[0]?.toUpperCase() ?? "?"}
        </div>
        <div className="text-center">
          <div className="font-semibold text-sm text-foreground">
            {roast.siteName}
          </div>
          <div className="text-xs text-muted-foreground break-all">
            {roast.siteUrl}
          </div>
        </div>
        <ScoreBadge score={roast.score} size="md" />
        <SeverityBadge severity={roast.severity as Severity} />
        <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground capitalize">
          {roast.siteType}
        </span>
      </div>

      <div className="flex-1 flex items-center gap-3 overflow-x-auto">
        {roast.thumbnails.length === 0 ? (
          <div className="flex-1 h-48 rounded-md bg-muted/40 border border-border flex items-center justify-center text-xs text-muted-foreground">
            Screenshot pending
          </div>
        ) : (
          roast.thumbnails.map((shot) => (
            <div
              key={shot.url}
              className="shrink-0 h-48 w-32 rounded-md overflow-hidden border border-border bg-muted/40"
            >
              <Image
                src={shot.url}
                alt={shot.alt}
                width={shot.width}
                height={shot.height}
                sizes="128px"
                className="h-full w-full object-cover object-top"
              />
            </div>
          ))
        )}
      </div>
    </Link>
  );
}
