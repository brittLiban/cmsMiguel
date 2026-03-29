import type { PrismaClient } from "@prisma/client";
import type { AppConfig } from "./config.js";
import type { CurrentUser } from "../common/auth.js";
import type { MinioService } from "../modules/storage/service.js";
import type { PaymentGateway } from "../modules/payments/gateway.js";
import type { EmailService } from "../modules/email/service.js";

declare module "fastify" {
  interface FastifyInstance {
    config: AppConfig;
    db: PrismaClient;
    storage: MinioService;
    payments: PaymentGateway;
    email: EmailService;
  }

  interface FastifyRequest {
    currentUser: CurrentUser | null;
    sessionId: string | null;
    rawBody?: Buffer | string;
  }
}
