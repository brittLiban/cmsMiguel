import type { FastifyPluginAsync } from "fastify";
import { z } from "zod";

import { requireAuth } from "../../common/auth.js";

const downloadsRoutes: FastifyPluginAsync = async (app) => {
  app.post("/api/account/downloads/:orderItemId", { preHandler: requireAuth }, async (request, reply) => {
    const params = z.object({ orderItemId: z.string().uuid() }).parse(request.params);
    const orderItem = await app.db.orderItem.findFirst({
      where: {
        id: params.orderItemId,
        order: {
          userId: request.currentUser!.id,
          paymentStatus: "PAID",
        },
      },
      include: {
        digitalAsset: true,
      },
    });

    if (!orderItem || !orderItem.digitalAsset) {
      return reply.notFound("Download not available");
    }

    const downloadUrl = await app.storage.createDownloadUrl(orderItem.digitalAsset.objectKey);

    await app.db.downloadEvent.create({
      data: {
        userId: request.currentUser!.id,
        orderItemId: orderItem.id,
        ipAddress: request.ip,
        userAgent: request.headers["user-agent"],
      },
    });

    return {
      url: downloadUrl,
      expiresInSeconds: 300,
    };
  });
};

export default downloadsRoutes;

