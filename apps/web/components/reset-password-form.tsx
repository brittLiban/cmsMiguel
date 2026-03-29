"use client";

import { useState } from "react";

export function ResetPasswordForm({ token }: { token: string }) {
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  async function handleSubmit(formData: FormData) {
    setPending(true);
    setMessage("");

    const response = await fetch("/api/auth/reset-password", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        token,
        password: String(formData.get("password") || ""),
      }),
    });

    const data = await response.json().catch(() => ({}));
    setPending(false);
    setMessage(response.ok ? "Password updated. You can log in again now." : data.message || "Reset failed");
  }

  return (
    <form action={handleSubmit} className="grid gap-4 rounded-[1.5rem] border border-[var(--border)] bg-white/70 p-6">
      <input
        className="rounded-xl border border-black/10 px-4 py-3"
        type="password"
        name="password"
        placeholder="New password"
        required
      />
      <button
        className="rounded-full bg-[var(--accent)] px-5 py-3 text-sm font-medium text-white disabled:opacity-70"
        disabled={pending}
        type="submit"
      >
        {pending ? "Updating..." : "Reset password"}
      </button>
      {message ? <p className="text-sm text-black/70">{message}</p> : null}
    </form>
  );
}

