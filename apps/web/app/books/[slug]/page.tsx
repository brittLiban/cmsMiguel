import { AddToCartButton } from "../../../components/add-to-cart-button";
import { SiteShell } from "../../../components/site-shell";
import { apiFetch } from "../../../lib/api";

type BookDetailResponse = {
  item?: {
    id: string;
    title: string;
    description: string;
    priceCents: number;
    currency: string;
    bookType: string;
  };
};

export default async function BookPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const book = await apiFetch<BookDetailResponse>(`/books/${slug}`, undefined, {});

  return (
    <SiteShell eyebrow="Book Detail" title={book.item?.title || "Book not found"}>
      <section className="grid gap-6 rounded-[2rem] border border-[var(--border)] bg-[var(--panel)] p-8 md:grid-cols-[1.2fr_0.8fr]">
        <article className="space-y-4">
          <p className="text-xs uppercase tracking-[0.3em] text-[var(--accent)]">{book.item?.bookType || "Unknown"}</p>
          <p className="text-lg leading-8 text-black/75">
            {book.item?.description || "This book is unavailable or the API is not currently reachable."}
          </p>
        </article>
        <aside className="rounded-[1.5rem] border border-black/10 bg-white/70 p-6">
          <p className="text-sm uppercase tracking-[0.3em] text-[var(--accent)]">Purchase</p>
          <p className="mt-4 text-4xl font-semibold">
            {book.item ? `$${(book.item.priceCents / 100).toFixed(2)}` : "N/A"}
          </p>
          <p className="mt-3 text-sm text-black/70">
            Add-to-cart UI is available from the cart and checkout flow integration step.
          </p>
          {book.item?.id ? (
            <div className="mt-4">
              <AddToCartButton bookId={book.item.id} />
            </div>
          ) : null}
        </aside>
      </section>
    </SiteShell>
  );
}
