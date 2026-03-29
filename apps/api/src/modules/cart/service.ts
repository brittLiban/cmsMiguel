import { FulfillmentStatus, OrderStatus, PaymentStatus } from "@prisma/client";
import type { FastifyInstance } from "fastify";

export const getOrCreateActiveCart = async (app: FastifyInstance, userId: string) => {
  const existingCart = await app.db.cart.findFirst({
    where: {
      userId,
      status: "ACTIVE",
    },
    include: {
      items: {
        include: {
          book: true,
        },
      },
    },
  });

  if (existingCart) {
    return existingCart;
  }

  return app.db.cart.create({
    data: {
      userId,
      status: "ACTIVE",
    },
    include: {
      items: {
        include: {
          book: true,
        },
      },
    },
  });
};

export const calculateCartTotals = (items: Array<{ quantity: number; unitPriceCents: number }>) => {
  const subtotalCents = items.reduce((total, item) => total + item.quantity * item.unitPriceCents, 0);

  return {
    subtotalCents,
    discountCents: 0,
    shippingCents: 0,
    taxCents: 0,
    totalCents: subtotalCents,
  };
};

export const createOrderFromCart = async (app: FastifyInstance, userId: string, cartId: string) => {
  const cart = await app.db.cart.findUnique({
    where: {
      id: cartId,
    },
    include: {
      user: true,
      items: {
        include: {
          book: true,
        },
      },
    },
  });

  if (!cart || !cart.user || cart.user.id !== userId) {
    throw app.httpErrors.notFound("Cart not found");
  }

  if (cart.items.length === 0) {
    throw app.httpErrors.badRequest("Cart is empty");
  }

  const totals = calculateCartTotals(cart.items);
  const hasPhysicalItems = cart.items.some((item) => item.book.bookType !== "DIGITAL");
  const orderNumber = `ORD-${Date.now()}`;

  const order = await app.db.order.create({
    data: {
      orderNumber,
      userId,
      status: OrderStatus.PENDING,
      paymentStatus: PaymentStatus.PENDING,
      fulfillmentStatus: hasPhysicalItems ? FulfillmentStatus.UNFULFILLED : FulfillmentStatus.FULFILLED,
      currency: "USD",
      subtotalCents: totals.subtotalCents,
      discountCents: totals.discountCents,
      shippingCents: totals.shippingCents,
      taxCents: totals.taxCents,
      totalCents: totals.totalCents,
      billingAddressSnapshot: {
        email: cart.user.email,
      },
      customerEmail: cart.user.email,
      items: {
        create: cart.items.map((item) => ({
          bookId: item.bookId,
          titleSnapshot: item.book.title,
          bookTypeSnapshot: item.book.bookType,
          quantity: item.quantity,
          unitPriceCents: item.unitPriceCents,
          lineTotalCents: item.quantity * item.unitPriceCents,
          digitalAssetIdSnapshot: item.book.digitalFileAssetId,
        })),
      },
    },
    include: {
      items: true,
    },
  });

  await app.db.cart.update({
    where: {
      id: cart.id,
    },
    data: {
      status: "CONVERTED",
    },
  });

  return order;
};

