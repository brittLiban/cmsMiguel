"use client";

import { useState } from "react";

export function DownloadButton({ orderItemId }: { orderItemId: string }) {
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  async function download() {
    setPending(true);
    setMessage("");

    const response = await fetch(`/api/account/downloads/${orderItemId}`, {
      method: "POST",
    });

    const data = await response.json().catch(() => ({}));
    setPending(false);

    if (!response.ok || !data.url) {
      setMessage(data.message || "Download unavailable");
      return;
    }

    window.open(data.url, "_blank", "noopener,noreferrer");
  }

  return (
    <div className="space-y-1">
      <button
        className="rounded-full border border-black/10 px-4 py-2 text-sm"
        disabled={pending}
        onClick={download}
        type="button"
      >
        {pending ? "Preparing..." : "Download"}
      </button>
      {message ? <p className="text-xs text-black/70">{message}</p> : null}
    </div>
  );
}

