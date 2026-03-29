import { Prisma } from "@prisma/client";
import type { FastifyRequest } from "fastify";

export const writeAdminAuditLog = async (request: FastifyRequest, input: {
  action: string;
  entityType: string;
  entityId: string;
  beforeData?: Prisma.InputJsonValue;
  afterData?: Prisma.InputJsonValue;
}) => {
  if (!request.currentUser) {
    return;
  }

  await request.server.db.adminAuditLog.create({
    data: {
      adminUserId: request.currentUser.id,
      action: input.action,
      entityType: input.entityType,
      entityId: input.entityId,
      beforeData: input.beforeData,
      afterData: input.afterData,
      ipAddress: request.ip,
    },
  });
};

