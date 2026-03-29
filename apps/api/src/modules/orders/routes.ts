import { PaymentStatus, Prisma } from "@prisma/client";
import type { FastifyPluginAsync, FastifyReply } from "fastify";
import { z } from "zod";

import { requireAuth } from "../../common/auth.js";
import { createOrderFromCart } from "../cart/service.js";
import { finalizeOrderPayment } from "./service.js";

const checkoutSchema = z.object({
  cartId: z.string().uuid().optional(),
});

const accountOrderSelect = {
  id: true,
  orderNumber: true,
  status: true,
  paymentStatus: true,
  fulfillmentStatus: true,
  subtotalCents: true,
  totalCents: true,
  currency: true,
  createdAt: true,
  items: {
    select: {
      id: true,
      titleSnapshot: true,
      bookTypeSnapshot: true,
      quantity: true,
      unitPriceCents: true,
      lineTotalCents: true,
      fulfilledAt: true,
    },
  },
} as const;

const paymentWebhookParamsSchema = z.object({
  provider: z.string().min(1),
});

const ordersRoutes: FastifyPluginAsync = async (app) => {
  app.post("/api/checkout", { preHandler: requireAuth }, async (request) => {
    const payload = checkoutSchema.parse(request.body ?? {});
    const cartId =
      payload.cartId ??
      (
        await app.db.cart.findFirst({
          where: {
            userId: request.currentUser!.id,
            status: "ACTIVE",
          },
        })
      )?.id;

    if (!cartId) {
      throw app.httpErrors.badRequest("No active cart found");
    }

    const order = await createOrderFromCart(app, request.currentUser!.id, cartId);
    const checkoutSession = await app.payments.createCheckoutSession({
      orderId: order.id,
      amountCents: order.totalCents,
      currency: order.currency,
      customerEmail: order.customerEmail,
      lineItems: order.items.map((item) => ({
        title: item.titleSnapshot,
        quantity: item.quantity,
        unitAmountCents: item.unitPriceCents,
      })),
      successUrl: app.config.STRIPE_SUCCESS_URL ?? `${app.config.NEXT_PUBLIC_APP_URL ?? "http://localhost:8080"}/account/orders`,
      cancelUrl: app.config.STRIPE_CANCEL_URL ?? `${app.config.NEXT_PUBLIC_APP_URL ?? "http://localhost:8080"}/checkout`,
    });

    await app.db.payment.create({
      data: {
        orderId: order.id,
        provider: checkoutSession.provider,
        providerPaymentId: checkoutSession.providerPaymentId,
        status: checkoutSession.status === "paid" ? PaymentStatus.PAID : PaymentStatus.PENDING,
        amountCents: order.totalCents,
        currency: order.currency,
        rawResponse: checkoutSession.rawResponse as Prisma.InputJsonValue,
      },
    });

    if (checkoutSession.status === "paid") {
      await finalizeOrderPayment(app, {
        orderId: order.id,
        provider: checkoutSession.provider,
        providerPaymentId: checkoutSession.providerPaymentId,
        rawResponse: checkoutSession.rawResponse as Prisma.InputJsonValue,
      });
    }

    return {
      orderId: order.id,
      checkoutUrl: checkoutSession.checkoutUrl,
      status: checkoutSession.status,
    };
  });

  app.post("/api/payments/webhook/:provider", async (request, reply: FastifyReply) => {
    const params = paymentWebhookParamsSchema.parse(request.params);

    if (params.provider !== app.payments.provider) {
      return reply.notFound("Payment provider not configured");
    }

    if (!app.payments.handleWebhook) {
      return reply.notImplemented("Webhook handling is unavailable for the configured provider");
    }

    const result = await app.payments.handleWebhook(
      request.rawBody ?? "",
      request.headers["stripe-signature"] as string | undefined,
    );

    if (result.status === "paid" && result.orderId) {
      await finalizeOrderPayment(app, {
        orderId: result.orderId,
        provider: result.provider,
        providerPaymentId: result.providerPaymentId,
        rawResponse: result.rawResponse as Prisma.InputJsonValue,
      });
    }

    return {
      received: true,
      status: result.status,
    };
  });

  app.get("/api/account/orders", { preHandler: requireAuth }, async (request) => {
    const orders = await app.db.order.findMany({
      where: {
        userId: request.currentUser!.id,
      },
      orderBy: {
        createdAt: "desc",
      },
      select: accountOrderSelect,
    });

    return {
      items: orders,
    };
  });

  app.get("/api/account/orders/:id", { preHandler: requireAuth }, async (request, reply) => {
    const params = z.object({ id: z.string().uuid() }).parse(request.params);
    const order = await app.db.order.findFirst({
      where: {
        id: params.id,
        userId: request.currentUser!.id,
      },
      select: accountOrderSelect,
    });

    if (!order) {
      return reply.notFound("Order not found");
    }

    return {
      item: order,
    };
  });
};

export default ordersRoutes;
