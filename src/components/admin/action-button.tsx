"use client";

import { useState, useTransition } from "react";

type ActionResult = { success: boolean; error?: string };

interface ActionButtonProps {
  action: () => Promise<ActionResult>;
  label: string;
  pendingLabel?: string;
  className?: string;
}

/**
 * Client button that runs a server action and surfaces success / error
 * feedback inline. Routes stay in sync with the server's post-action
 * `revalidatePath` via `useTransition`.
 */
export function ActionButton({
  action,
  label,
  pendingLabel,
  className = "text-xs text-accent hover:underline",
}: ActionButtonProps) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function run() {
    setError(null);
    startTransition(async () => {
      try {
        const result = await action();
        if (!result.success) {
          setError(result.error ?? "Action failed");
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Action failed");
      }
    });
  }

  return (
    <span className="inline-flex items-center gap-2">
      <button
        onClick={run}
        disabled={pending}
        className={`${className} disabled:opacity-50`}
      >
        {pending ? (pendingLabel ?? "…") : label}
      </button>
      {error && (
        <span role="alert" className="text-xs text-destructive">
          {error}
        </span>
      )}
    </span>
  );
}
