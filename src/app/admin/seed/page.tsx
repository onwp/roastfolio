"use client";

import { useState, useActionState } from "react";
import { addBulkToQueue } from "@/actions/queue";
import { importFromSource, queueScrapedSites } from "@/actions/seed";
import type { ScrapedSite } from "@/lib/scrapers";

const SOURCES = ["saaslandingpage.com", "landingfolio.com", "lapa.ninja"];

export default function SeedPage() {
  const [bulkState, bulkAction, bulkPending] = useActionState(
    async (_prev: unknown, formData: FormData) => addBulkToQueue(formData),
    null
  );

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Content Seeding</h1>
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Gallery import */}
        <div className="rounded-lg border border-border bg-card p-6">
          <h2 className="text-lg font-semibold mb-4">Import from Gallery</h2>
          <p className="text-sm text-muted-foreground mb-4">
            Scrape site URLs from design gallery sites. Click Import to fetch sites, then queue selected ones.
          </p>
          {SOURCES.map((source) => (
            <SourceImporter key={source} source={source} />
          ))}
        </div>

        {/* Bulk URL paste */}
        <div className="rounded-lg border border-border bg-card p-6">
          <h2 className="text-lg font-semibold mb-4">Bulk URL Import</h2>
          <form action={bulkAction}>
            <textarea
              name="urls"
              placeholder="Paste URLs here (one per line)..."
              rows={8}
              required
              className="w-full rounded-md border border-border bg-muted px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-accent font-mono"
            />
            <button
              type="submit"
              disabled={bulkPending}
              className="mt-3 rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-foreground hover:bg-accent/90 transition-colors disabled:opacity-50"
            >
              {bulkPending ? "Importing..." : "Queue All"}
            </button>
          </form>

          {bulkState && "success" in bulkState && bulkState.success && (
            <p className="mt-3 text-sm text-green-400">
              {bulkState.queued} queued, {bulkState.duplicates} duplicates
              skipped (of {bulkState.total} total)
            </p>
          )}
          {bulkState && "error" in bulkState && bulkState.error && (
            <p className="mt-3 text-sm text-destructive">{bulkState.error}</p>
          )}
        </div>
      </div>
    </div>
  );
}

function SourceImporter({ source }: { source: string }) {
  const [loading, setLoading] = useState(false);
  const [sites, setSites] = useState<ScrapedSite[] | null>(null);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [error, setError] = useState<string | null>(null);
  const [queueResult, setQueueResult] = useState<{ queued: number; duplicates: number } | null>(null);
  const [queuing, setQueuing] = useState(false);

  async function handleImport() {
    setLoading(true);
    setError(null);
    setSites(null);
    setQueueResult(null);
    try {
      const result = await importFromSource(source);
      if (result.success) {
        setSites(result.sites);
        // Select all by default
        setSelected(new Set(result.sites.map((_, i) => i)));
        if (result.errors.length > 0) {
          setError(`Scrape warnings: ${result.errors.join(", ")}`);
        }
      } else {
        setError(result.error);
      }
    } catch {
      setError("Import failed");
    } finally {
      setLoading(false);
    }
  }

  async function handleQueue() {
    if (!sites) return;
    const selectedSites = sites.filter((_, i) => selected.has(i));
    if (selectedSites.length === 0) return;

    setQueuing(true);
    try {
      const result = await queueScrapedSites(selectedSites);
      if (result.success) {
        setQueueResult({ queued: result.queued, duplicates: result.duplicates });
      } else {
        setError(result.error);
      }
    } catch {
      setError("Queuing failed");
    } finally {
      setQueuing(false);
    }
  }

  function toggleAll() {
    if (!sites) return;
    if (selected.size === sites.length) {
      setSelected(new Set());
    } else {
      setSelected(new Set(sites.map((_, i) => i)));
    }
  }

  return (
    <div className="border border-border rounded-md p-3 mb-3">
      <div className="flex items-center justify-between">
        <span className="text-sm font-mono">{source}</span>
        <button
          onClick={handleImport}
          disabled={loading}
          className="rounded-md bg-accent px-3 py-1 text-xs font-medium text-accent-foreground hover:bg-accent/90 transition-colors disabled:opacity-50"
        >
          {loading ? "Scraping..." : "Import"}
        </button>
      </div>

      {error && <p className="mt-2 text-xs text-destructive">{error}</p>}

      {sites && sites.length > 0 && (
        <div className="mt-3">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-muted-foreground">
              {sites.length} sites found, {selected.size} selected
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={toggleAll}
                className="text-xs text-accent hover:underline"
              >
                {selected.size === sites.length ? "Deselect all" : "Select all"}
              </button>
              <button
                onClick={handleQueue}
                disabled={queuing || selected.size === 0}
                className="rounded-md bg-accent px-3 py-1 text-xs font-medium text-accent-foreground hover:bg-accent/90 transition-colors disabled:opacity-50"
              >
                {queuing ? "Queuing..." : `Queue ${selected.size} Selected`}
              </button>
            </div>
          </div>

          <div className="max-h-48 overflow-y-auto border border-border rounded-md divide-y divide-border">
            {sites.map((site, i) => (
              <label
                key={i}
                className="flex items-center gap-2 px-2 py-1 text-xs hover:bg-muted/50 cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={selected.has(i)}
                  onChange={() => {
                    const next = new Set(selected);
                    if (next.has(i)) next.delete(i);
                    else next.add(i);
                    setSelected(next);
                  }}
                  className="rounded"
                />
                <span className="font-mono truncate">{site.url}</span>
                {site.name && (
                  <span className="text-muted-foreground">({site.name})</span>
                )}
              </label>
            ))}
          </div>

          {queueResult && (
            <p className="mt-2 text-xs text-green-400">
              {queueResult.queued} queued, {queueResult.duplicates} duplicates skipped
            </p>
          )}
        </div>
      )}

      {sites && sites.length === 0 && (
        <p className="mt-2 text-xs text-muted-foreground">No sites found.</p>
      )}
    </div>
  );
}
