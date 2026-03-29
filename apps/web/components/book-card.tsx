import Link from "next/link";
import { AddToCartButton } from "./add-to-cart-button";

export function BookCard({
  book,
}: {
  book: {
    id: string;
    slug: string;
    title: string;
    description: string;
    shortDescription?: string | null;
    priceCents: number;
    bookType: string;
  };
}) {
  return (
    <article className="rounded-[1.5rem] border border-[var(--border)] bg-white/70 p-6">
      <div className="space-y-3">
        <p className="text-xs uppercase tracking-[0.25em] text-[var(--accent)]">{book.bookType}</p>
        <h2 className="text-2xl font-semibold">{book.title}</h2>
        <p className="line-clamp-3 text-sm leading-7 text-black/70">
          {book.shortDescription || book.description}
        </p>
      </div>
      <div className="mt-6 flex items-center justify-between">
        <p className="text-lg font-semibold">${(book.priceCents / 100).toFixed(2)}</p>
      </div>
      <div className="mt-4 flex items-center justify-between gap-4">
        <Link className="rounded-full border border-black/10 px-4 py-2 text-sm" href={`/books/${book.slug}`}>
          View book
        </Link>
        <AddToCartButton bookId={book.id} />
      </div>
    </article>
  );
}
