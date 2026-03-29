import { AdminFulfillButton } from "../../../components/admin-fulfill-button";
import { SiteShell } from "../../../components/site-shell";
import { apiServerFetch } from "../../../lib/api";

type AdminOrdersResponse = {
  items: Array<{
    id: string;
    orderNumber: string;
    customerEmail: string;
    totalCents: number;
    paymentStatus: string;
    fulfillmentStatus: string;
  }>;
};

export default async function AdminOrdersPage() {
  const orders = await apiServerFetch<AdminOrdersResponse>("/admin/orders", undefined, { items: [] });

  return (
    <SiteShell eyebrow="Admin" title="Orders">
      <section className="grid gap-4">
        {orders.items.map((order) => (
          <article key={order.id} className="rounded-[1.5rem] border border-[var(--border)] bg-white/70 p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.25em] text-[var(--accent)]">{order.orderNumber}</p>
                <h2 className="mt-2 text-xl font-semibold">{order.customerEmail}</h2>
              </div>
              <div className="text-right text-sm text-black/70">
                <p>{order.paymentStatus}</p>
                <p>{order.fulfillmentStatus}</p>
                <p className="mt-2 text-lg font-semibold text-black">${(order.totalCents / 100).toFixed(2)}</p>
                <div className="mt-3">
                  <AdminFulfillButton orderId={order.id} />
                </div>
              </div>
            </div>
          </article>
        ))}
      </section>
    </SiteShell>
  );
}
