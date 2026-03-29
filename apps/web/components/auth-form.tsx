"use client";

import { useState } from "react";

export function AuthForm({
  mode,
}: {
  mode: "login" | "register";
}) {
  const [message, setMessage] = useState<string>("");
  const [pending, setPending] = useState(false);

  async function handleSubmit(formData: FormData) {
    setPending(true);
    setMessage("");

    const payload =
      mode === "login"
        ? {
            email: String(formData.get("email") || ""),
            password: String(formData.get("password") || ""),
          }
        : {
            email: String(formData.get("email") || ""),
            password: String(formData.get("password") || ""),
            firstName: String(formData.get("firstName") || ""),
            lastName: String(formData.get("lastName") || ""),
          };

    const response = await fetch(`/api/auth/${mode}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json().catch(() => ({}));
    setPending(false);
    setMessage(response.ok ? `${mode} successful` : data.message || `${mode} failed`);
  }

  return (
    <form
      action={handleSubmit}
      className="grid gap-4 rounded-[1.5rem] border border-[var(--border)] bg-white/70 p-6"
    >
      {mode === "register" ? (
        <>
          <input className="rounded-xl border border-black/10 px-4 py-3" name="firstName" placeholder="First name" />
          <input className="rounded-xl border border-black/10 px-4 py-3" name="lastName" placeholder="Last name" />
        </>
      ) : null}
      <input
        className="rounded-xl border border-black/10 px-4 py-3"
        type="email"
        name="email"
        placeholder="Email"
        required
      />
      <input
        className="rounded-xl border border-black/10 px-4 py-3"
        type="password"
        name="password"
        placeholder="Password"
        required
      />
      <button
        className="rounded-full bg-[var(--accent)] px-5 py-3 text-sm font-medium text-white disabled:opacity-70"
        disabled={pending}
        type="submit"
      >
        {pending ? "Submitting..." : mode === "login" ? "Log In" : "Create account"}
      </button>
      {message ? <p className="text-sm text-black/70">{message}</p> : null}
    </form>
  );
}

