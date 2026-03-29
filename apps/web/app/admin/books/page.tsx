import { AdminBookForm } from "../../../components/admin-book-form";
import { AdminPublishButton } from "../../../components/admin-publish-button";
import { SiteShell } from "../../../components/site-shell";
import { apiServerFetch, type AdminBooksResponse } from "../../../lib/api";

export default async function AdminBooksPage() {
  const books = await apiServerFetch<AdminBooksResponse>("/admin/books", undefined, { items: [] });

  return (
    <SiteShell eyebrow="Admin" title="Books">
      <AdminBookForm />
      <section className="grid gap-4">
        {books.items.map((book) => (
          <article key={book.id} className="rounded-[1.5rem] border border-[var(--border)] bg-white/70 p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.25em] text-[var(--accent)]">{book.bookType}</p>
                <h2 className="mt-2 text-2xl font-semibold">{book.title}</h2>
              </div>
              <div className="text-right">
                <p className="text-lg font-semibold">${(book.priceCents / 100).toFixed(2)}</p>
                <div className="mt-3">
                  <AdminPublishButton bookId={book.id} isPublished={book.isPublished} />
                </div>
              </div>
            </div>
          </article>
        ))}
      </section>
    </SiteShell>
  );
}
