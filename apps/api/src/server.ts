import { buildApp } from "./app/build-app.js";

const start = async () => {
  const app = await buildApp();

  try {
    await app.listen({
      host: app.config.APP_HOST,
      port: app.config.PORT,
    });
  } catch (error) {
    app.log.error(error);
    process.exit(1);
  }
};

void start();

