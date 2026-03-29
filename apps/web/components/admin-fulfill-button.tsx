"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function AdminFulfillButton({ orderId }: { orderId: string }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function fulfill() {
    setPending(true);

    await fetch(`/api/admin/orders/${orderId}/fulfill`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ fulfilled: true }),
    });

    setPending(false);
    router.refresh();
  }

  return (
    <button
      className="rounded-full border border-black/10 px-4 py-2 text-sm"
      disabled={pending}
      onClick={fulfill}
      type="button"
    >
      {pending ? "Updating..." : "Mark fulfilled"}
    </button>
  );
}

