import { BookType, FulfillmentStatus, Prisma } from "@prisma/client";
import type { FastifyPluginAsync } from "fastify";
import { z } from "zod";

import { requireRole } from "../../common/auth.js";
import { writeAdminAuditLog } from "../../common/audit.js";

const fulfillOrderSchema = z.object({
  fulfilled: z.boolean().default(true),
});

const adminRoutes: FastifyPluginAsync = async (app) => {
  app.get("/api/admin/orders", { preHandler: requireRole("ADMIN") }, async () => {
    const orders = await app.db.order.findMany({
      orderBy: {
        createdAt: "desc",
      },
      select: {
        id: true,
        orderNumber: true,
        status: true,
        paymentStatus: true,
        fulfillmentStatus: true,
        totalCents: true,
        currency: true,
        customerEmail: true,
        createdAt: true,
        placedAt: true,
        items: {
          select: {
            id: true,
            titleSnapshot: true,
            bookTypeSnapshot: true,
            quantity: true,
            fulfilledAt: true,
          },
        },
      },
    });

    return { items: orders };
  });

  app.patch("/api/admin/orders/:id/fulfill", { preHandler: requireRole("ADMIN") }, async (request, reply) => {
    const params = z.object({ id: z.string().uuid() }).parse(request.params);
    fulfillOrderSchema.parse(request.body ?? {});

    const order = await app.db.order.findUnique({
      where: {
        id: params.id,
      },
      include: {
        items: true,
      },
    });

    if (!order) {
      return reply.notFound("Order not found");
    }

    const physicalItems = order.items.filter((item) => item.bookTypeSnapshot !== BookType.DIGITAL);

    await app.db.orderItem.updateMany({
      where: {
        id: {
          in: physicalItems.map((item) => item.id),
        },
      },
      data: {
        fulfilledAt: new Date(),
      },
    });

    const updatedOrder = await app.db.order.update({
      where: {
        id: order.id,
      },
      data: {
        fulfillmentStatus: FulfillmentStatus.FULFILLED,
        status: order.paymentStatus === "PAID" ? "FULFILLED" : order.status,
      },
      select: {
        id: true,
        orderNumber: true,
        fulfillmentStatus: true,
        status: true,
      },
    });

    await writeAdminAuditLog(request, {
      action: "order.fulfill",
      entityType: "order",
      entityId: order.id,
      beforeData: {
        fulfillmentStatus: order.fulfillmentStatus,
      } as Prisma.InputJsonValue,
      afterData: {
        fulfillmentStatus: updatedOrder.fulfillmentStatus,
      } as Prisma.InputJsonValue,
    });

    return { item: updatedOrder };
  });

  app.get("/api/admin/customers", { preHandler: requireRole("ADMIN") }, async () => {
    const customers = await app.db.user.findMany({
      where: {
        role: "CUSTOMER",
      },
      orderBy: {
        createdAt: "desc",
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        createdAt: true,
        _count: {
          select: {
            orders: true,
          },
        },
      },
    });

    return { items: customers };
  });

  app.get("/api/admin/stats", { preHandler: requireRole("ADMIN") }, async () => {
    const [orderCount, paidOrders, customerCount, publishedBooks] = await Promise.all([
      app.db.order.count(),
      app.db.order.aggregate({
        _sum: {
          totalCents: true,
        },
        where: {
          paymentStatus: "PAID",
        },
      }),
      app.db.user.count({
        where: {
          role: "CUSTOMER",
        },
      }),
      app.db.book.count({
        where: {
          isPublished: true,
        },
      }),
    ]);

    return {
      totalOrders: orderCount,
      totalSalesCents: paidOrders._sum.totalCents ?? 0,
      customerCount,
      publishedBookCount: publishedBooks,
    };
  });
};

export default adminRoutes;

