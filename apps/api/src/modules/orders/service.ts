import { FulfillmentStatus, OrderStatus, PaymentStatus, Prisma } from "@prisma/client";
import type { FastifyInstance } from "fastify";

export const finalizeOrderPayment = async (
  app: FastifyInstance,
  input: {
    orderId: string;
    provider: string;
    providerPaymentId?: string | null;
    rawResponse?: Prisma.InputJsonValue;
  },
) => {
  const order = await app.db.order.findUnique({
    where: {
      id: input.orderId,
    },
    include: {
      items: true,
      payments: true,
    },
  });

  if (!order) {
    throw app.httpErrors.notFound("Order not found");
  }

  const payment =
    order.payments.find((entry) => entry.provider === input.provider) ??
    (await app.db.payment.create({
      data: {
        orderId: order.id,
        provider: input.provider,
        providerPaymentId: input.providerPaymentId ?? null,
        status: PaymentStatus.PAID,
        amountCents: order.totalCents,
        currency: order.currency,
        rawResponse: input.rawResponse,
      },
    }));

  if (payment.status !== PaymentStatus.PAID) {
    await app.db.payment.update({
      where: {
        id: payment.id,
      },
      data: {
        status: PaymentStatus.PAID,
        providerPaymentId: input.providerPaymentId ?? payment.providerPaymentId,
        rawResponse: input.rawResponse ?? undefined,
      },
    });
  }

  if (order.paymentStatus !== PaymentStatus.PAID) {
    const hasPhysicalItems = order.items.some((item) => item.bookTypeSnapshot !== "DIGITAL");
    const digitalItems = order.items.filter((item) => item.bookTypeSnapshot !== "PHYSICAL");

    await app.db.order.update({
      where: {
        id: order.id,
      },
      data: {
        status: OrderStatus.PAID,
        paymentStatus: PaymentStatus.PAID,
        fulfillmentStatus: hasPhysicalItems ? FulfillmentStatus.UNFULFILLED : FulfillmentStatus.FULFILLED,
        placedAt: new Date(),
      },
    });

    await app.email.sendOrderConfirmation({
      to: order.customerEmail,
      orderNumber: order.orderNumber,
      downloadCount: digitalItems.length,
    });

    await app.db.emailLog.create({
      data: {
        userId: order.userId,
        orderId: order.id,
        templateKey: "order-confirmation",
        recipientEmail: order.customerEmail,
        status: "SENT",
        sentAt: new Date(),
      },
    });
  }

  return order;
};
