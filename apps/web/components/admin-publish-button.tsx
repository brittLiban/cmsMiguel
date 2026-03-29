"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function AdminPublishButton({ bookId, isPublished }: { bookId: string; isPublished?: boolean }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function togglePublish() {
    setPending(true);

    await fetch(`/api/admin/books/${bookId}/publish`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ isPublished: !isPublished }),
    });

    setPending(false);
    router.refresh();
  }

  return (
    <button
      className="rounded-full border border-black/10 px-4 py-2 text-sm"
      disabled={pending}
      onClick={togglePublish}
      type="button"
    >
      {pending ? "Saving..." : isPublished ? "Unpublish" : "Publish"}
    </button>
  );
}

