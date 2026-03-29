import type { FastifyPluginAsync } from "fastify";
import { z } from "zod";

import { requireAuth } from "../../common/auth.js";
import { calculateCartTotals, getOrCreateActiveCart } from "./service.js";

const addCartItemSchema = z.object({
  bookId: z.string().uuid(),
  quantity: z.number().int().positive().max(50).default(1),
});

const updateCartItemSchema = z.object({
  quantity: z.number().int().positive().max(50),
});

const cartRoutes: FastifyPluginAsync = async (app) => {
  app.get("/api/cart", { preHandler: requireAuth }, async (request) => {
    const cart = await getOrCreateActiveCart(app, request.currentUser!.id);

    return {
      item: cart,
      totals: calculateCartTotals(cart.items),
    };
  });

  app.post("/api/cart/items", { preHandler: requireAuth }, async (request, reply) => {
    const payload = addCartItemSchema.parse(request.body);
    const cart = await getOrCreateActiveCart(app, request.currentUser!.id);
    const book = await app.db.book.findFirst({
      where: {
        id: payload.bookId,
        isPublished: true,
      },
    });

    if (!book) {
      return reply.notFound("Book not found");
    }

    const item = await app.db.cartItem.upsert({
      where: {
        cartId_bookId: {
          cartId: cart.id,
          bookId: payload.bookId,
        },
      },
      update: {
        quantity: {
          increment: payload.quantity,
        },
      },
      create: {
        cartId: cart.id,
        bookId: book.id,
        quantity: payload.quantity,
        unitPriceCents: book.priceCents,
      },
    });

    return reply.status(201).send({ item });
  });

  app.patch("/api/cart/items/:id", { preHandler: requireAuth }, async (request, reply) => {
    const params = z.object({ id: z.string().uuid() }).parse(request.params);
    const payload = updateCartItemSchema.parse(request.body);
    const cart = await getOrCreateActiveCart(app, request.currentUser!.id);

    const item = await app.db.cartItem.findFirst({
      where: {
        id: params.id,
        cartId: cart.id,
      },
    });

    if (!item) {
      return reply.notFound("Cart item not found");
    }

    return {
      item: await app.db.cartItem.update({
        where: {
          id: item.id,
        },
        data: {
          quantity: payload.quantity,
        },
      }),
    };
  });

  app.delete("/api/cart/items/:id", { preHandler: requireAuth }, async (request, reply) => {
    const params = z.object({ id: z.string().uuid() }).parse(request.params);
    const cart = await getOrCreateActiveCart(app, request.currentUser!.id);

    await app.db.cartItem.deleteMany({
      where: {
        id: params.id,
        cartId: cart.id,
      },
    });

    return reply.status(204).send();
  });
};

export default cartRoutes;

