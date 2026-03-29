"use client";

import { useState } from "react";

export function CheckoutButton() {
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  async function checkout() {
    setPending(true);
    setMessage("");

    const response = await fetch("/api/checkout", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({}),
    });

    const data = await response.json().catch(() => ({}));
    setPending(false);

    if (!response.ok) {
      setMessage(data.message || "Checkout failed");
      return;
    }

    if (data.checkoutUrl && typeof data.checkoutUrl === "string" && data.checkoutUrl.startsWith("http")) {
      window.location.href = data.checkoutUrl;
      return;
    }

    setMessage(`Order created: ${data.orderId}`);
  }

  return (
    <div className="space-y-2">
      <button
        className="rounded-full bg-[var(--accent)] px-5 py-3 text-sm font-medium text-white disabled:opacity-70"
        disabled={pending}
        onClick={checkout}
        type="button"
      >
        {pending ? "Processing..." : "Complete checkout"}
      </button>
      {message ? <p className="text-sm text-black/70">{message}</p> : null}
    </div>
  );
}
