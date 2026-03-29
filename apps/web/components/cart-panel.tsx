"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import type { CartResponse } from "../lib/api";

export function CartPanel({ initialCart }: { initialCart: CartResponse | null }) {
  const router = useRouter();
  const [pendingItemId, setPendingItemId] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  if (!initialCart) {
    return (
      <section className="rounded-[2rem] border border-[var(--border)] bg-[var(--panel)] p-8 text-black/70">
        Sign in and add published books to start a checkout.
      </section>
    );
  }

  async function updateQuantity(id: string, quantity: number) {
    setPendingItemId(id);
    setMessage("");

    const response = await fetch(`/api/cart/items/${id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ quantity }),
    });

    setPendingItemId(null);

    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      setMessage(data.message || "Unable to update cart");
      return;
    }

    router.refresh();
  }

  async function removeItem(id: string) {
    setPendingItemId(id);
    setMessage("");

    const response = await fetch(`/api/cart/items/${id}`, {
      method: "DELETE",
    });

    setPendingItemId(null);

    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      setMessage(data.message || "Unable to remove item");
      return;
    }

    router.refresh();
  }

  return (
    <section className="grid gap-4">
      {initialCart.item.items.map((item) => (
        <article key={item.id} className="rounded-[1.5rem] border border-[var(--border)] bg-white/70 p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-[var(--accent)]">{item.book.bookType}</p>
              <h2 className="mt-2 text-2xl font-semibold">{item.book.title}</h2>
            </div>
            <p className="text-lg font-semibold">${(item.unitPriceCents / 100).toFixed(2)}</p>
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button
              className="rounded-full border border-black/10 px-3 py-2 text-sm"
              disabled={pendingItemId === item.id || item.quantity <= 1}
              onClick={() => updateQuantity(item.id, item.quantity - 1)}
              type="button"
            >
              -
            </button>
            <span className="min-w-8 text-center text-sm">{item.quantity}</span>
            <button
              className="rounded-full border border-black/10 px-3 py-2 text-sm"
              disabled={pendingItemId === item.id}
              onClick={() => updateQuantity(item.id, item.quantity + 1)}
              type="button"
            >
              +
            </button>
            <button
              className="rounded-full border border-black/10 px-4 py-2 text-sm text-black/70"
              disabled={pendingItemId === item.id}
              onClick={() => removeItem(item.id)}
              type="button"
            >
              Remove
            </button>
          </div>
        </article>
      ))}
      <aside className="rounded-[1.5rem] border border-[var(--border)] bg-[var(--panel)] p-6">
        <p className="text-xs uppercase tracking-[0.3em] text-[var(--accent)]">Total</p>
        <p className="mt-3 text-3xl font-semibold">${(initialCart.totals.totalCents / 100).toFixed(2)}</p>
      </aside>
      {message ? <p className="text-sm text-black/70">{message}</p> : null}
    </section>
  );
}

