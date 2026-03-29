import argon2 from "argon2";
import type { FastifyInstance, FastifyPluginAsync } from "fastify";
import { z } from "zod";

import {
  clearSessionCookie,
  createSecureToken,
  createSessionToken,
  hashSessionToken,
  requireAuth,
  setSessionCookie,
  toCurrentUser,
} from "../../common/auth.js";
import { emailSchema, passwordSchema } from "../../common/schemas.js";
import { getSessionStore } from "../../db/session-store.js";

const authUserSelect = {
  id: true,
  email: true,
  role: true,
  status: true,
  firstName: true,
  lastName: true,
} as const;

const registerSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
  firstName: z.string().trim().min(1).max(100).optional(),
  lastName: z.string().trim().min(1).max(100).optional(),
});

const loginSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
});

const forgotPasswordSchema = z.object({
  email: emailSchema,
});

const resetPasswordSchema = z.object({
  token: z.string().min(32),
  password: passwordSchema,
});

const createSession = async (
  app: FastifyInstance,
  userId: string,
  userAgent: string | undefined,
  ipAddress: string,
) => {
  const sessionStore = getSessionStore(app);
  const token = createSessionToken();
  const ttlDays = app.config.SESSION_TTL_DAYS;
  const expiresAt = new Date(Date.now() + ttlDays * 24 * 60 * 60 * 1000);

  await sessionStore.create({
    data: {
      userId,
      tokenHash: hashSessionToken(token),
      expiresAt,
      userAgent,
      ipAddress,
    },
  });

  return {
    token,
    expiresAt,
    maxAgeSeconds: ttlDays * 24 * 60 * 60,
  };
};

const authRoutes: FastifyPluginAsync = async (app) => {
  const sessionStore = getSessionStore(app);

  app.post("/api/auth/register", async (request, reply) => {
    const payload = registerSchema.parse(request.body);
    const existingUser = await app.db.user.findUnique({
      where: {
        email: payload.email,
      },
    });

    if (existingUser) {
      return reply.conflict("Email already registered");
    }

    const passwordHash = await argon2.hash(payload.password);
    const user = await app.db.user.create({
      data: {
        email: payload.email,
        passwordHash,
        firstName: payload.firstName ?? null,
        lastName: payload.lastName ?? null,
      },
      select: authUserSelect,
    });

    const session = await createSession(app, user.id, request.headers["user-agent"], request.ip);
    setSessionCookie(request, reply, session.token, session.maxAgeSeconds);

    return reply.status(201).send({
      user: toCurrentUser(user),
    });
  });

  app.post("/api/auth/login", async (request, reply) => {
    const payload = loginSchema.parse(request.body);
    const user = await app.db.user.findUnique({
      where: {
        email: payload.email,
      },
      select: {
        ...authUserSelect,
        passwordHash: true,
      },
    });

    if (!user || !(await argon2.verify(user.passwordHash, payload.password))) {
      return reply.unauthorized("Invalid email or password");
    }

    const session = await createSession(app, user.id, request.headers["user-agent"], request.ip);
    setSessionCookie(request, reply, session.token, session.maxAgeSeconds);

    return {
      user: toCurrentUser(user),
    };
  });

  app.post("/api/auth/logout", { preHandler: requireAuth }, async (request, reply) => {
    if (request.sessionId) {
      await sessionStore.deleteMany({
        where: {
          id: request.sessionId,
        },
      });
    }

    clearSessionCookie(request, reply);

    return reply.status(204).send();
  });

  app.get("/api/auth/me", async (request) => ({
    user: request.currentUser,
  }));

  app.post("/api/auth/forgot-password", async (request) => {
    const payload = forgotPasswordSchema.parse(request.body);
    const user = await app.db.user.findUnique({
      where: {
        email: payload.email,
      },
      select: {
        id: true,
        email: true,
      },
    });

    if (!user) {
      return {
        ok: true,
      };
    }

    const resetToken = createSecureToken();
    const resetTokenHash = hashSessionToken(resetToken);
    const resetTokenExpires = new Date(Date.now() + 60 * 60 * 1000);
    const resetUrl = `${app.config.NEXT_PUBLIC_APP_URL ?? "http://localhost:8080"}/reset-password?token=${resetToken}`;

    await app.db.user.update({
      where: {
        id: user.id,
      },
      data: {
        resetTokenHash,
        resetTokenExpires,
      },
    });

    await app.email.sendPasswordReset({
      to: user.email,
      resetUrl,
    });

    await app.db.emailLog.create({
      data: {
        userId: user.id,
        templateKey: "password-reset",
        recipientEmail: user.email,
        status: "SENT",
        sentAt: new Date(),
      },
    });

    return {
      ok: true,
    };
  });

  app.post("/api/auth/reset-password", async (request, reply) => {
    const payload = resetPasswordSchema.parse(request.body);
    const user = await app.db.user.findFirst({
      where: {
        resetTokenHash: hashSessionToken(payload.token),
        resetTokenExpires: {
          gt: new Date(),
        },
      },
    });

    if (!user) {
      return reply.notFound("Reset token is invalid or expired");
    }

    await app.db.user.update({
      where: {
        id: user.id,
      },
      data: {
        passwordHash: await argon2.hash(payload.password),
        resetTokenHash: null,
        resetTokenExpires: null,
      },
    });

    await sessionStore.deleteMany({
      where: {
        userId: user.id,
      },
    });

    return {
      ok: true,
    };
  });
};

export default authRoutes;
