import type { FastifyPluginAsync } from "fastify";

const healthRoutes: FastifyPluginAsync = async (app) => {
  const healthHandler = async () => ({
    status: "ok" as const,
    service: "api",
    timestamp: new Date().toISOString(),
  });

  app.get("/health", healthHandler);
  app.get("/api/health", healthHandler);

  const readyHandler = async () => {
    await app.db.$queryRaw`SELECT 1`;

    return {
      status: "ok" as const,
      database: "connected",
      timestamp: new Date().toISOString(),
    };
  };

  app.get("/ready", readyHandler);
  app.get("/api/ready", readyHandler);
};

export default healthRoutes;
