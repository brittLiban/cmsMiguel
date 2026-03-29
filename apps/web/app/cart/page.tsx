import { CartPanel } from "../../components/cart-panel";
import { SiteShell } from "../../components/site-shell";
import { apiServerFetch, type CartResponse } from "../../lib/api";

export default async function CartPage() {
  const cart = await apiServerFetch<CartResponse | null>("/cart", undefined, null);

  return (
    <SiteShell eyebrow="Checkout" title="Cart">
      <CartPanel initialCart={cart} />
    </SiteShell>
  );
}
