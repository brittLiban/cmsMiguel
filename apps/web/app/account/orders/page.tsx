import { DownloadButton } from "../../../components/download-button";
import { SiteShell } from "../../../components/site-shell";
import { apiServerFetch, type OrderListResponse } from "../../../lib/api";

export default async function AccountOrdersPage() {
  const orders = await apiServerFetch<OrderListResponse>("/account/orders", undefined, { items: [] });

  return (
    <SiteShell eyebrow="Customer Account" title="Your Orders">
      <section className="grid gap-4">
        {orders.items.length > 0 ? (
          orders.items.map((order) => (
            <article key={order.id} className="rounded-[1.5rem] border border-[var(--border)] bg-white/70 p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs uppercase tracking-[0.25em] text-[var(--accent)]">{order.orderNumber}</p>
                  <h2 className="mt-2 text-2xl font-semibold">${(order.totalCents / 100).toFixed(2)}</h2>
                </div>
                <div className="text-sm text-black/70">
                  <p>{order.paymentStatus}</p>
                  <p>{order.fulfillmentStatus}</p>
                </div>
              </div>
              <div className="mt-4 grid gap-2 text-sm text-black/75">
                {order.items.map((item) => (
                  <div key={item.id} className="flex items-center justify-between gap-4">
                    <p>
                      {item.titleSnapshot} x {item.quantity}
                    </p>
                    {item.bookTypeSnapshot !== "PHYSICAL" ? <DownloadButton orderItemId={item.id} /> : null}
                  </div>
                ))}
              </div>
            </article>
          ))
        ) : (
          <div className="rounded-[1.5rem] border border-[var(--border)] bg-white/70 p-6 text-black/70">
            No orders visible. Sign in through the API-backed auth flow and place a checkout to populate this view.
          </div>
        )}
      </section>
    </SiteShell>
  );
}
