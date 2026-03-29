"use client";

import { useState } from "react";

export function AddToCartButton({ bookId }: { bookId: string }) {
  const [message, setMessage] = useState<string>("");
  const [pending, setPending] = useState(false);

  async function addToCart() {
    setPending(true);
    setMessage("");

    const response = await fetch("/api/cart/items", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        bookId,
        quantity: 1,
      }),
    });

    const data = await response.json().catch(() => ({}));
    setPending(false);
    setMessage(response.ok ? "Added to cart" : data.message || "Could not add to cart");
  }

  return (
    <div className="space-y-2">
      <button
        className="rounded-full bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white disabled:opacity-70"
        disabled={pending}
        onClick={addToCart}
        type="button"
      >
        {pending ? "Adding..." : "Add to cart"}
      </button>
      {message ? <p className="text-xs text-black/70">{message}</p> : null}
    </div>
  );
}

