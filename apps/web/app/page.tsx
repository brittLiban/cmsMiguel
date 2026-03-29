import Link from "next/link";

import { BookCard } from "../components/book-card";
import { SiteShell } from "../components/site-shell";
import { apiFetch, type BookListResponse } from "../lib/api";

export default async function HomePage() {
  const books = await apiFetch<BookListResponse>("/books", undefined, { items: [] });

  return (
    <SiteShell eyebrow="Book Platform MVP" title="Storefront, secure digital delivery, and owner-run administration.">
      <section className="grid gap-6 rounded-[2rem] border border-[var(--border)] bg-[var(--panel)] p-8 md:grid-cols-[1.4fr_0.9fr]">
        <div className="space-y-5">
          <p className="max-w-2xl text-lg leading-8 text-black/70">
            This storefront is wired to the book commerce API. Published books appear in the catalog, customer
            purchases unlock downloads, and the same deployment includes the admin dashboard.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link className="rounded-full bg-[var(--accent)] px-5 py-3 text-sm font-medium text-white" href="/catalog">
              Browse catalog
            </Link>
            <Link className="rounded-full border border-black/10 px-5 py-3 text-sm" href="/admin">
              Open admin
            </Link>
          </div>
        </div>
        <div className="rounded-[1.5rem] border border-black/10 bg-white/70 p-6">
          <p className="text-xs uppercase tracking-[0.3em] text-[var(--accent)]">Published Books</p>
          <p className="mt-4 text-5xl font-semibold">{books.items.length}</p>
          <p className="mt-2 text-sm text-black/70">Pulled from the live catalog endpoint when the API is available.</p>
        </div>
      </section>
      <section className="grid gap-5 md:grid-cols-3">
        {books.items.slice(0, 3).map((book) => (
          <BookCard key={book.id} book={book} />
        ))}
      </section>
    </SiteShell>
  );
}
