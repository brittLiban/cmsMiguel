import Link from "next/link";

export function SiteShell({
  title,
  eyebrow,
  children,
}: {
  title: string;
  eyebrow: string;
  children: React.ReactNode;
}) {
  return (
    <main className="min-h-screen px-5 py-8 md:px-8 md:py-10">
      <div className="mx-auto flex max-w-6xl flex-col gap-8">
        <header className="rounded-[2rem] border border-[var(--border)] bg-[var(--panel)] p-6 shadow-[0_24px_80px_rgba(60,37,20,0.08)] backdrop-blur">
          <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div className="space-y-3">
              <p className="text-xs uppercase tracking-[0.35em] text-[var(--accent)]">{eyebrow}</p>
              <h1 className="text-4xl font-semibold leading-tight md:text-5xl">{title}</h1>
            </div>
            <nav className="flex flex-wrap gap-3 text-sm text-black/70">
              <Link href="/">Home</Link>
              <Link href="/catalog">Catalog</Link>
              <Link href="/cart">Cart</Link>
              <Link href="/checkout">Checkout</Link>
              <Link href="/account/orders">Account</Link>
              <Link href="/admin">Admin</Link>
              <Link href="/login">Login</Link>
            </nav>
          </div>
        </header>
        {children}
      </div>
    </main>
  );
}

