import { CheckoutButton } from "../../components/checkout-button";
import { SiteShell } from "../../components/site-shell";
import { apiServerFetch, type CartResponse } from "../../lib/api";

export default async function CheckoutPage() {
  const cart = await apiServerFetch<CartResponse | null>("/cart", undefined, null);

  return (
    <SiteShell eyebrow="Checkout" title="Secure Checkout">
      <section className="grid gap-4 rounded-[2rem] border border-[var(--border)] bg-[var(--panel)] p-8">
        <p className="text-lg leading-8 text-black/70">
          Checkout finalizes against the stub payment gateway and creates paid orders immediately. Replace the gateway
          implementation later without changing this page contract.
        </p>
        <p className="text-sm text-black/70">
          Cart total: {cart ? `$${(cart.totals.totalCents / 100).toFixed(2)}` : "sign in to load cart"}
        </p>
        <CheckoutButton />
      </section>
    </SiteShell>
  );
}
