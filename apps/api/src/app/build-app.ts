import Fastify from "fastify";

import { getConfig } from "./config.js";
import { loggerConfig } from "./logger.js";
import { registerPlugins } from "./plugins.js";
import { errorHandler } from "../common/errors.js";
import adminRoutes from "../modules/admin/routes.js";
import authRoutes from "../modules/auth/routes.js";
import booksRoutes from "../modules/books/routes.js";
import cartRoutes from "../modules/cart/routes.js";
import downloadsRoutes from "../modules/downloads/routes.js";
import healthRoutes from "../modules/health/routes.js";
import ordersRoutes from "../modules/orders/routes.js";
import storageRoutes from "../modules/storage/routes.js";
import systemRoutes from "../modules/system/routes.js";

export const buildApp = async () => {
  const config = getConfig();
  const app = Fastify({
    logger: loggerConfig,
    trustProxy: true,
  });

  await registerPlugins(app, config);

  app.setErrorHandler(errorHandler);
  await app.register(healthRoutes);
  await app.register(systemRoutes);
  await app.register(authRoutes);
  await app.register(booksRoutes);
  await app.register(adminRoutes);
  await app.register(storageRoutes);
  await app.register(cartRoutes);
  await app.register(ordersRoutes);
  await app.register(downloadsRoutes);

  return app;
};
