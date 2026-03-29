import { UserStatus } from "@prisma/client";
import cookie from "@fastify/cookie";
import cors from "@fastify/cors";
import multipart from "@fastify/multipart";
import rawBody from "fastify-raw-body";
import sensible from "@fastify/sensible";
import type { FastifyInstance } from "fastify";

import type { AppConfig } from "./config.js";
import { hashSessionToken, toCurrentUser } from "../common/auth.js";
import { prisma } from "../db/client.js";
import { getSessionStore } from "../db/session-store.js";
import { createEmailService } from "../modules/email/service.js";
import { StripePaymentGateway, StubPaymentGateway } from "../modules/payments/gateway.js";
import { MinioService } from "../modules/storage/service.js";

export const registerPlugins = async (app: FastifyInstance, config: AppConfig) => {
  await app.register(sensible);
  await app.register(multipart, {
    limits: {
      fileSize: 25 * 1024 * 1024,
      files: 1,
    },
  });
  await app.register(rawBody, {
    global: false,
    encoding: false,
    runFirst: true,
    routes: ["/api/payments/webhook/:provider"],
  });
  await app.register(cookie, {
    secret: config.SESSION_SECRET,
    hook: "onRequest",
  });
  await app.register(cors, {
    origin: true,
    credentials: true,
  });

  app.decorate("config", config);
  app.decorate("db", prisma);
  app.decorate("storage", new MinioService(config));
  app.decorate(
    "payments",
    config.PAYMENT_PROVIDER === "stripe" && config.STRIPE_SECRET_KEY && config.STRIPE_WEBHOOK_SECRET
      ? new StripePaymentGateway(config.STRIPE_SECRET_KEY, config.STRIPE_WEBHOOK_SECRET)
      : new StubPaymentGateway(),
  );
  app.decorate("email", createEmailService(config));
  app.decorateRequest("currentUser", null);
  app.decorateRequest("sessionId", null);

  const sessionStore = getSessionStore(app);

  app.addHook("onRequest", async (request) => {
    const sessionCookie = request.cookies[config.SESSION_COOKIE_NAME];

    if (!sessionCookie) {
      return;
    }

    const unsignedCookie = request.unsignCookie(sessionCookie);

    if (!unsignedCookie.valid) {
      return;
    }

    const session = await sessionStore.findUnique({
      where: {
        tokenHash: hashSessionToken(unsignedCookie.value),
      },
      include: {
        user: true,
      },
    });

    if (!session || session.expiresAt <= new Date() || session.user.status !== UserStatus.ACTIVE) {
      return;
    }

    request.currentUser = toCurrentUser(session.user);
    request.sessionId = session.id;

    await sessionStore.update({
      where: {
        id: session.id,
      },
      data: {
        lastSeenAt: new Date(),
      },
    });
  });
};
