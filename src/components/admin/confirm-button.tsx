"use client";

import { useState, useTransition } from "react";

type ActionResult = { success: boolean; error?: string };

interface ConfirmButtonProps {
  action: () => Promise<ActionResult>;
  label: string;
  confirmLabel?: string;
  className?: string;
}

/**
 * Two-step destructive button: the first click reveals a confirm + cancel
 * pair, the second click executes. Surfaces server-action errors inline.
 */
export function ConfirmButton({
  action,
  label,
  confirmLabel = "Confirm",
  className,
}: ConfirmButtonProps) {
  const [confirming, setConfirming] = useState(false);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function run() {
    setError(null);
    startTransition(async () => {
      try {
        const result = await action();
        if (result.success) {
          setConfirming(false);
        } else {
          setError(result.error ?? "Action failed");
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Action failed");
      }
    });
  }

  if (confirming) {
    return (
      <span className="inline-flex items-center gap-2">
        <button
          onClick={run}
          disabled={pending}
          className="text-xs text-destructive font-medium hover:underline disabled:opacity-50"
        >
          {pending ? "…" : confirmLabel}
        </button>
        <button
          onClick={() => {
            setConfirming(false);
            setError(null);
          }}
          className="text-xs text-muted-foreground hover:underline"
        >
          Cancel
        </button>
        {error && (
          <span role="alert" className="text-xs text-destructive">
            {error}
          </span>
        )}
      </span>
    );
  }

  return (
    <button
      onClick={() => setConfirming(true)}
      className={className || "text-xs text-destructive hover:underline"}
    >
      {label}
    </button>
  );
}
