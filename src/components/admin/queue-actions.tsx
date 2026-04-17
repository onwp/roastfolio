"use client";

import { ActionButton } from "./action-button";
import { ConfirmButton } from "./confirm-button";
import { deleteQueueItem, retryQueueItem } from "@/actions/queue";

export function QueueDeleteButton({ itemId }: { itemId: string }) {
  return (
    <ConfirmButton
      action={() => deleteQueueItem(itemId)}
      label="Remove"
      confirmLabel="Yes, remove"
    />
  );
}

export function QueueRetryButton({ itemId }: { itemId: string }) {
  return (
    <ActionButton
      action={() => retryQueueItem(itemId)}
      label="Retry"
      pendingLabel="Retrying…"
    />
  );
}
