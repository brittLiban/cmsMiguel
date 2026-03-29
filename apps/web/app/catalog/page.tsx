import { BookCard } from "../../components/book-card";
import { SiteShell } from "../../components/site-shell";
import { apiFetch, type BookListResponse } from "../../lib/api";

export default async function CatalogPage() {
  const books = await apiFetch<BookListResponse>("/books", undefined, { items: [] });

  return (
    <SiteShell eyebrow="Storefront" title="Catalog">
      <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {books.items.length > 0 ? (
          books.items.map((book) => <BookCard key={book.id} book={book} />)
        ) : (
          <div className="rounded-[1.5rem] border border-[var(--border)] bg-white/70 p-6 text-black/70">
            No published books yet. Create and publish books from the admin dashboard.
          </div>
        )}
      </section>
    </SiteShell>
  );
}

