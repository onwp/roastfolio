"use client";
import { useState } from "react";

export function ConfirmButton({
  action,
  label,
  confirmLabel = "Confirm",
  className = "",
}: {
  action: () => Promise<unknown>;
  label: string;
  confirmLabel?: string;
  className?: string;
}) {
  const [confirming, setConfirming] = useState(false);
  const [pending, setPending] = useState(false);

  async function handleConfirm() {
    setPending(true);
    try {
      await action();
    } finally {
      setPending(false);
      setConfirming(false);
    }
  }

  if (confirming) {
    return (
      <span className="inline-flex items-center gap-1">
        <button
          onClick={handleConfirm}
          disabled={pending}
          className="text-xs text-destructive font-medium hover:underline disabled:opacity-50"
        >
          {pending ? "..." : confirmLabel}
        </button>
        <button
          onClick={() => setConfirming(false)}
          className="text-xs text-muted-foreground hover:underline"
        >
          Cancel
        </button>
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
