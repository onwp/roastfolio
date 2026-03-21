import { getQueueItems } from "@/db/queries/queue";
import { QueueDeleteButton, QueueRetryButton } from "@/components/admin/queue-actions";

export const dynamic = "force-dynamic";

export default async function QueuePage() {
  let items: Awaited<ReturnType<typeof getQueueItems>> = [];
  try {
    items = await getQueueItems();
  } catch {
    // DB not connected
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Generation Queue</h1>
      <div className="rounded-lg border border-border bg-card">
        <div className="border-b border-border px-6 py-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">
            Queue Items ({items.length})
          </h2>
        </div>
        {items.length === 0 ? (
          <div className="p-6 text-center text-sm text-muted-foreground">
            Queue is empty. Add domains from{" "}
            <a href="/admin/new" className="text-accent hover:underline">
              New Roast
            </a>{" "}
            or{" "}
            <a href="/admin/seed" className="text-accent hover:underline">
              Seed
            </a>
            .
          </div>
        ) : (
          <div className="divide-y divide-border">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between px-6 py-3"
              >
                <div>
                  <div className="text-sm font-medium font-mono">
                    {item.siteUrl}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {item.source} · retry: {item.retryCount}
                    {item.errorMessage && (
                      <span className="text-destructive ml-2">
                        {item.errorMessage.slice(0, 80)}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span
                    className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                      item.status === "complete"
                        ? "bg-green-500/10 text-green-400"
                        : item.status === "failed"
                          ? "bg-red-500/10 text-red-400"
                          : item.status === "pending"
                            ? "bg-yellow-500/10 text-yellow-400"
                            : "bg-blue-500/10 text-blue-400"
                    }`}
                  >
                    {item.status}
                  </span>
                  {item.status === "failed" && (
                    <QueueRetryButton itemId={item.id} />
                  )}
                  <QueueDeleteButton itemId={item.id} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="mt-6 rounded-lg border border-border bg-card p-6">
        <h3 className="text-sm font-semibold mb-2">Process Queue</h3>
        <p className="text-xs text-muted-foreground mb-3">
          Run the queue processor to generate roasts for all pending items:
        </p>
        <code className="block text-xs bg-muted px-3 py-2 rounded font-mono text-foreground">
          npx tsx scripts/process-queue.ts
        </code>
      </div>
    </div>
  );
}
