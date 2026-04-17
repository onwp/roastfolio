"use client";

import { ActionButton } from "./action-button";
import { ConfirmButton } from "./confirm-button";
import { deletePost, publishPost, unpublishPost } from "@/actions/posts";

export function PostDeleteButton({ postId }: { postId: string }) {
  return (
    <ConfirmButton
      action={() => deletePost(postId)}
      label="Delete"
      confirmLabel="Yes, delete"
    />
  );
}

export function PostPublishButton({ postId }: { postId: string }) {
  return (
    <ActionButton
      action={() => publishPost(postId)}
      label="Publish"
      pendingLabel="Publishing…"
      className="text-xs text-green-400 hover:underline"
    />
  );
}

export function PostUnpublishButton({ postId }: { postId: string }) {
  return (
    <ActionButton
      action={() => unpublishPost(postId)}
      label="Unpublish"
      pendingLabel="Unpublishing…"
      className="text-xs text-yellow-400 hover:underline"
    />
  );
}
