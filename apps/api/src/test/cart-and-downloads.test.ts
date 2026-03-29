import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { buildApp } from "../app/build-app.js";
import { calculateCartTotals } from "../modules/cart/service.js";

describe("cart and download routes", () => {
  let app: Awaited<ReturnType<typeof buildApp>>;

  beforeAll(async () => {
    process.env.DATABASE_URL = process.env.DATABASE_URL ?? "postgresql://user:pass@localhost:5432/db";
    process.env.SESSION_SECRET = process.env.SESSION_SECRET ?? "test-secret-123";
    app = await buildApp();
  });

  afterAll(async () => {
    await app.close();
  });

  it("calculates cart totals from line items", () => {
    expect(
      calculateCartTotals([
        { quantity: 2, unitPriceCents: 1500 },
        { quantity: 1, unitPriceCents: 2500 },
      ]),
    ).toEqual({
      subtotalCents: 5500,
      discountCents: 0,
      shippingCents: 0,
      taxCents: 0,
      totalCents: 5500,
    });
  });

  it("blocks cart access without authentication", async () => {
    const response = await app.inject({
      method: "GET",
      url: "/api/cart",
    });

    expect(response.statusCode).toBe(401);
  });

  it("blocks download access without authentication", async () => {
    const response = await app.inject({
      method: "POST",
      url: "/api/account/downloads/3dcb3b96-11ab-494d-bf4e-4d8d68e7c4f3",
    });

    expect(response.statusCode).toBe(401);
  });
});
