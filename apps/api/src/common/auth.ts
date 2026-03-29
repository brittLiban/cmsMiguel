import { createHash, randomBytes } from "node:crypto";

import type { UserRole, UserStatus } from "@prisma/client";
import type { FastifyReply, FastifyRequest } from "fastify";

export type CurrentUser = {
  id: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  firstName: string | null;
  lastName: string | null;
};

export const hashSessionToken = (token: string) =>
  createHash("sha256").update(token).digest("hex");

export const createSessionToken = () => randomBytes(32).toString("hex");
export const createSecureToken = () => randomBytes(32).toString("hex");

export const sessionCookieOptions = (request: FastifyRequest) => ({
  httpOnly: true,
  sameSite: "lax" as const,
  secure: request.protocol === "https" || process.env.NODE_ENV === "production",
  path: "/",
  signed: true,
});

export const setSessionCookie = (
  request: FastifyRequest,
  reply: FastifyReply,
  token: string,
  maxAgeSeconds: number,
) => {
  reply.setCookie(request.server.config.SESSION_COOKIE_NAME, token, {
    ...sessionCookieOptions(request),
    maxAge: maxAgeSeconds,
  });
};

export const clearSessionCookie = (request: FastifyRequest, reply: FastifyReply) => {
  reply.clearCookie(request.server.config.SESSION_COOKIE_NAME, sessionCookieOptions(request));
};

export const requireAuth = async (request: FastifyRequest, reply: FastifyReply) => {
  if (!request.currentUser) {
    return reply.unauthorized("Authentication required");
  }
};

export const requireRole =
  (...roles: UserRole[]) =>
  async (request: FastifyRequest, reply: FastifyReply) => {
    if (!request.currentUser) {
      return reply.unauthorized("Authentication required");
    }

    if (!roles.includes(request.currentUser.role)) {
      return reply.forbidden("Insufficient permissions");
    }
  };

export const toCurrentUser = (user: {
  id: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  firstName: string | null;
  lastName: string | null;
}): CurrentUser => ({
  id: user.id,
  email: user.email,
  role: user.role,
  status: user.status,
  firstName: user.firstName,
  lastName: user.lastName,
});
