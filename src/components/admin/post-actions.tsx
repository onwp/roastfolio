"use client";

import { ConfirmButton } from "./confirm-button";
import { deletePost, publishPost, unpublishPost } from "@/actions/posts";

export function PostDeleteButton({ postId }: { postId: string }) {
  return (
    <ConfirmButton
      action={async () => { await deletePost(postId); }}
      label="Delete"
      confirmLabel="Yes, delete"
    />
  );
}

export function PostPublishButton({ postId }: { postId: string }) {
  return (
    <button
      onClick={async () => { await publishPost(postId); }}
      className="text-xs text-green-400 hover:underline"
    >
      Publish
    </button>
  );
}

export function PostUnpublishButton({ postId }: { postId: string }) {
  return (
    <button
      onClick={async () => { await unpublishPost(postId); }}
      className="text-xs text-yellow-400 hover:underline"
    >
      Unpublish
    </button>
  );
}
