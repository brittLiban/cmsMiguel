import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { buildApp } from "../app/build-app.js";

describe("admin routes", () => {
  let app: Awaited<ReturnType<typeof buildApp>>;

  beforeAll(async () => {
    process.env.DATABASE_URL = process.env.DATABASE_URL ?? "postgresql://user:pass@localhost:5432/db";
    process.env.SESSION_SECRET = process.env.SESSION_SECRET ?? "test-secret-123";
    app = await buildApp();
  });

  afterAll(async () => {
    await app.close();
  });

  it("blocks admin stats without authentication", async () => {
    const response = await app.inject({
      method: "GET",
      url: "/api/admin/stats",
    });

    expect(response.statusCode).toBe(401);
  });
});
