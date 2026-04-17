"use client";

import { useEffect } from "react";

export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Admin route error:", error);
  }, [error]);

  return (
    <div className="p-8">
      <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-6">
        <h2 className="text-lg font-semibold text-destructive mb-2">
          Admin page failed to load
        </h2>
        <p className="text-sm text-muted-foreground mb-4">
          {error.message || "Unexpected error."}
          {error.digest ? ` (digest: ${error.digest})` : null}
        </p>
        <button
          onClick={reset}
          className="rounded-md bg-accent px-3 py-1.5 text-sm font-medium text-accent-foreground hover:bg-accent/90 transition-colors"
        >
          Retry
        </button>
      </div>
    </div>
  );
}
