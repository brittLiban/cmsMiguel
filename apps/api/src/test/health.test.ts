import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { buildApp } from "../app/build-app.js";

describe("health routes", () => {
  let app: Awaited<ReturnType<typeof buildApp>>;

  beforeAll(async () => {
    process.env.DATABASE_URL = process.env.DATABASE_URL ?? "postgresql://user:pass@localhost:5432/db";
    app = await buildApp();
  });

  afterAll(async () => {
    await app.close();
  });

  it("returns service health", async () => {
    const response = await app.inject({
      method: "GET",
      url: "/health",
    });

    expect(response.statusCode).toBe(200);
  });
});

