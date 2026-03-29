import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { buildApp } from "../app/build-app.js";
import { prisma } from "../db/client.js";

describe("auth and books routes", () => {
  let app: Awaited<ReturnType<typeof buildApp>>;

  beforeAll(async () => {
    process.env.DATABASE_URL = process.env.DATABASE_URL ?? "postgresql://user:pass@localhost:5432/db";
    process.env.SESSION_SECRET = process.env.SESSION_SECRET ?? "test-secret-123";
    app = await buildApp();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("returns null for unauthenticated current user", async () => {
    const response = await app.inject({
      method: "GET",
      url: "/api/auth/me",
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({ user: null });
  });

  it("blocks protected route without a session", async () => {
    const response = await app.inject({
      method: "GET",
      url: "/api/protected/ping",
    });

    expect(response.statusCode).toBe(401);
  });

  it("returns public books", async () => {
    vi.spyOn(prisma.book, "findMany").mockResolvedValueOnce([
      {
        id: "book-1",
        slug: "clean-architecture",
        title: "Clean Architecture",
        description: "A book about practical architecture.",
        shortDescription: "Architecture",
        bookType: "DIGITAL",
        priceCents: 2500,
        currency: "USD",
        isPublished: true,
        publishedAt: new Date("2026-01-01T00:00:00.000Z"),
        inventoryQuantity: null,
        trackInventory: false,
        allowBackorder: false,
        createdAt: new Date("2026-01-01T00:00:00.000Z"),
        updatedAt: new Date("2026-01-01T00:00:00.000Z"),
        coverImageAsset: null,
      },
    ] as never);

    const response = await app.inject({
      method: "GET",
      url: "/api/books",
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({
      items: [
        {
          slug: "clean-architecture",
          title: "Clean Architecture",
        },
      ],
    });
  });

  it("blocks admin books list without authentication", async () => {
    const response = await app.inject({
      method: "GET",
      url: "/api/admin/books",
    });

    expect(response.statusCode).toBe(401);
  });

  it("returns ok for unknown forgot-password email", async () => {
    vi.spyOn(prisma.user, "findUnique").mockResolvedValueOnce(null as never);

    const response = await app.inject({
      method: "POST",
      url: "/api/auth/forgot-password",
      payload: {
        email: "missing@example.com",
      },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({ ok: true });
  });

  it("rejects an invalid reset token", async () => {
    vi.spyOn(prisma.user, "findFirst").mockResolvedValueOnce(null as never);

    const response = await app.inject({
      method: "POST",
      url: "/api/auth/reset-password",
      payload: {
        token: "12345678901234567890123456789012",
        password: "super-secret-password",
      },
    });

    expect(response.statusCode).toBe(404);
  });
});
