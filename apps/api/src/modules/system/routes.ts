import type { FastifyPluginAsync } from "fastify";

import { requireAuth } from "../../common/auth.js";

const systemRoutes: FastifyPluginAsync = async (app) => {
  app.get("/api", async () => ({
    name: "book-platform-api",
    version: "0.1.0",
  }));

  app.get("/api/protected/ping", { preHandler: requireAuth }, async (request) => ({
    status: "ok" as const,
    message: "Protected route reachable",
    user: request.currentUser,
  }));
};

export default systemRoutes;
