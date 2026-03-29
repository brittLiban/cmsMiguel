export const loggerConfig =
  process.env.NODE_ENV === "production"
    ? true
    : {
        level: "debug",
        transport: {
          target: "pino-pretty",
          options: {
            translateTime: "SYS:standard",
            ignore: "pid,hostname",
          },
        },
      };
