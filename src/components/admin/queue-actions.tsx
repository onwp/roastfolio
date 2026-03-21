"use client";

import { ConfirmButton } from "./confirm-button";
import { deleteQueueItem, retryQueueItem } from "@/actions/queue";

export function QueueDeleteButton({ itemId }: { itemId: string }) {
  return (
    <ConfirmButton
      action={async () => { await deleteQueueItem(itemId); }}
      label="Remove"
      confirmLabel="Yes, remove"
    />
  );
}

export function QueueRetryButton({ itemId }: { itemId: string }) {
  return (
    <button
      onClick={async () => { await retryQueueItem(itemId); }}
      className="text-xs text-accent hover:underline"
    >
      Retry
    </button>
  );
}
