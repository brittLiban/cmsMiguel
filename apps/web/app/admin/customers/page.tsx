import { SiteShell } from "../../../components/site-shell";
import { apiServerFetch } from "../../../lib/api";

type CustomersResponse = {
  items: Array<{
    id: string;
    email: string;
    firstName?: string | null;
    lastName?: string | null;
    _count: {
      orders: number;
    };
  }>;
};

export default async function AdminCustomersPage() {
  const customers = await apiServerFetch<CustomersResponse>("/admin/customers", undefined, { items: [] });

  return (
    <SiteShell eyebrow="Admin" title="Customers">
      <section className="grid gap-4">
        {customers.items.map((customer) => (
          <article key={customer.id} className="rounded-[1.5rem] border border-[var(--border)] bg-white/70 p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold">
                  {[customer.firstName, customer.lastName].filter(Boolean).join(" ") || "Unnamed customer"}
                </h2>
                <p className="mt-1 text-sm text-black/70">{customer.email}</p>
              </div>
              <p className="text-sm text-black/70">{customer._count.orders} orders</p>
            </div>
          </article>
        ))}
      </section>
    </SiteShell>
  );
}
