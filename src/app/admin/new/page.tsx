"use client";

import { useActionState } from "react";
import { triggerGeneration } from "@/actions/generate";

export default function NewRoastPage() {
  const [state, formAction, isPending] = useActionState(
    async (_prev: unknown, formData: FormData) => triggerGeneration(formData),
    null
  );

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">New Roast</h1>
      <div className="max-w-xl">
        <form
          action={formAction}
          className="rounded-lg border border-border bg-card p-6"
        >
          <label className="block text-sm font-medium text-foreground mb-2">
            Enter a domain to roast
          </label>
          <div className="flex gap-3">
            <input
              type="text"
              name="siteUrl"
              placeholder="e.g. notion.so"
              required
              className="flex-1 rounded-md border border-border bg-muted px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-accent"
            />
            <button
              type="submit"
              disabled={isPending}
              className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-foreground hover:bg-accent/90 transition-colors disabled:opacity-50"
            >
              {isPending ? "Queueing..." : "Generate"}
            </button>
          </div>

          {state && "success" in state && state.success && (
            <p className="mt-3 text-sm text-success">
              Added to queue! Run{" "}
              <code className="text-xs bg-muted px-1 py-0.5 rounded font-mono">
                npx tsx scripts/process-queue.ts
              </code>{" "}
              to generate.
            </p>
          )}

          {state && "error" in state && state.error && (
            <p className="mt-3 text-sm text-destructive">{state.error}</p>
          )}

          <p className="mt-2 text-xs text-muted-foreground">
            The domain will be added to the generation queue. Run the queue
            processor to capture screenshots and generate the roast via Claude
            Code CLI.
          </p>
        </form>
      </div>
    </div>
  );
}
