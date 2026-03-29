import Link from "next/link";

import { SiteShell } from "../../components/site-shell";
import { StatCard } from "../../components/stat-card";
import { apiServerFetch, type AdminStatsResponse } from "../../lib/api";

export default async function AdminDashboardPage() {
  const stats = await apiServerFetch<AdminStatsResponse>("/admin/stats", undefined, {
    totalOrders: 0,
    totalSalesCents: 0,
    customerCount: 0,
    publishedBookCount: 0,
  });

  return (
    <SiteShell eyebrow="Admin" title="Dashboard">
      <section className="grid gap-5 md:grid-cols-4">
        <StatCard label="Orders" value={String(stats.totalOrders)} />
        <StatCard label="Sales" value={`$${(stats.totalSalesCents / 100).toFixed(2)}`} />
        <StatCard label="Customers" value={String(stats.customerCount)} />
        <StatCard label="Published" value={String(stats.publishedBookCount)} />
      </section>
      <section className="grid gap-4 md:grid-cols-3">
        <Link className="rounded-[1.5rem] border border-[var(--border)] bg-white/70 p-6" href="/admin/books">
          Manage books
        </Link>
        <Link className="rounded-[1.5rem] border border-[var(--border)] bg-white/70 p-6" href="/admin/orders">
          Manage orders
        </Link>
        <Link className="rounded-[1.5rem] border border-[var(--border)] bg-white/70 p-6" href="/admin/customers">
          View customers
        </Link>
      </section>
    </SiteShell>
  );
}
