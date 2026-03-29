import type { FastifyPluginAsync, FastifyRequest } from "fastify";
import { z } from "zod";

import { requireRole } from "../../common/auth.js";

const parseUpload = async (request: FastifyRequest) => {
  const file = await request.file();

  if (!file) {
    throw request.server.httpErrors.badRequest("File is required");
  }

  const buffer = await file.toBuffer();

  return {
    buffer,
    contentType: file.mimetype,
    fileName: file.filename,
  };
};

const storageRoutes: FastifyPluginAsync = async (app) => {
  app.post("/api/admin/uploads/cover", { preHandler: requireRole("ADMIN") }, async (request, reply) => {
    const file = await parseUpload(request);

    if (!file.contentType.startsWith("image/")) {
      return reply.badRequest("Cover uploads must be images");
    }

    const upload = await app.storage.uploadCover(file);
    const asset = await app.db.asset.create({
      data: {
        ...upload,
        assetKind: "COVER_IMAGE",
        uploadedByUserId: request.currentUser!.id,
      },
    });

    return reply.status(201).send({ item: asset });
  });

  app.post("/api/admin/uploads/digital-file", { preHandler: requireRole("ADMIN") }, async (request, reply) => {
    const file = await parseUpload(request);
    const query = z.object({ mimeType: z.string().optional() }).parse(request.query);

    if (!(file.contentType === "application/pdf" || query.mimeType === "application/pdf")) {
      return reply.badRequest("Digital book uploads must be PDF files");
    }

    const upload = await app.storage.uploadBookFile({
      ...file,
      contentType: "application/pdf",
    });
    const asset = await app.db.asset.create({
      data: {
        ...upload,
        assetKind: "DIGITAL_BOOK",
        uploadedByUserId: request.currentUser!.id,
      },
    });

    return reply.status(201).send({ item: asset });
  });
};

export default storageRoutes;
