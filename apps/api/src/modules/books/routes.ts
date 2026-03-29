import { BookType } from "@prisma/client";
import type { FastifyPluginAsync } from "fastify";
import { z } from "zod";

import { writeAdminAuditLog } from "../../common/audit.js";
import { requireRole } from "../../common/auth.js";
import { paginationSchema } from "../../common/schemas.js";
import { slugify } from "../../common/slug.js";

const bookBaseSchema = z.object({
  title: z.string().trim().min(1).max(255),
  description: z.string().trim().min(1),
  shortDescription: z.string().trim().max(500).optional().nullable(),
  slug: z.string().trim().min(1).max(255).optional(),
  sku: z.string().trim().max(100).optional().nullable(),
  bookType: z.nativeEnum(BookType),
  priceCents: z.number().int().nonnegative(),
  currency: z.string().trim().length(3).default("USD"),
  coverImageAssetId: z.string().uuid().optional().nullable(),
  digitalFileAssetId: z.string().uuid().optional().nullable(),
  inventoryQuantity: z.number().int().nonnegative().optional().nullable(),
  trackInventory: z.boolean().default(false),
  allowBackorder: z.boolean().default(false),
});

const createBookSchema = bookBaseSchema;

const updateBookSchema = bookBaseSchema.partial().superRefine((value, ctx) => {
  if (Object.keys(value).length === 0) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "At least one field must be provided.",
    });
  }
});

const publishSchema = z.object({
  isPublished: z.boolean(),
});

const normalizeBookInput = (payload: z.infer<typeof bookBaseSchema>) => ({
  ...payload,
  shortDescription: payload.shortDescription ?? null,
  sku: payload.sku ?? null,
  coverImageAssetId: payload.coverImageAssetId ?? null,
  digitalFileAssetId: payload.digitalFileAssetId ?? null,
  inventoryQuantity: payload.trackInventory ? payload.inventoryQuantity ?? 0 : null,
});

const publicBookSelect = {
  id: true,
  slug: true,
  title: true,
  description: true,
  shortDescription: true,
  bookType: true,
  priceCents: true,
  currency: true,
  isPublished: true,
  publishedAt: true,
  inventoryQuantity: true,
  trackInventory: true,
  allowBackorder: true,
  createdAt: true,
  updatedAt: true,
  coverImageAsset: {
    select: {
      id: true,
      bucket: true,
      objectKey: true,
      mimeType: true,
    },
  },
} as const;

const adminBookSelect = {
  ...publicBookSelect,
  sku: true,
  digitalFileAssetId: true,
  coverImageAssetId: true,
  digitalFileAsset: {
    select: {
      id: true,
      bucket: true,
      objectKey: true,
      mimeType: true,
    },
  },
} as const;

const booksRoutes: FastifyPluginAsync = async (app) => {
  app.get("/api/books", async (request) => {
    const query = paginationSchema.extend({
      search: z.string().trim().optional(),
    }).parse(request.query);

    const books = await app.db.book.findMany({
      where: {
        isPublished: true,
        ...(query.search
          ? {
              OR: [
                { title: { contains: query.search, mode: "insensitive" } },
                { description: { contains: query.search, mode: "insensitive" } },
              ],
            }
          : {}),
      },
      orderBy: {
        createdAt: "desc",
      },
      skip: (query.page - 1) * query.pageSize,
      take: query.pageSize,
      select: publicBookSelect,
    });

    return {
      items: books,
      page: query.page,
      pageSize: query.pageSize,
    };
  });

  app.get("/api/books/:slug", async (request, reply) => {
    const params = z.object({ slug: z.string().min(1) }).parse(request.params);
    const book = await app.db.book.findUnique({
      where: {
        slug: params.slug,
      },
      select: publicBookSelect,
    });

    if (!book || !book.isPublished) {
      return reply.notFound("Book not found");
    }

    return {
      item: book,
    };
  });

  app.get("/api/admin/books", { preHandler: requireRole("ADMIN") }, async () => {
    const books = await app.db.book.findMany({
      orderBy: {
        updatedAt: "desc",
      },
      select: adminBookSelect,
    });

    return {
      items: books,
    };
  });

  app.post("/api/admin/books", { preHandler: requireRole("ADMIN") }, async (request, reply) => {
    const payload = createBookSchema.parse(request.body);
    const slug = payload.slug ? slugify(payload.slug) : slugify(payload.title);
    const normalizedPayload = normalizeBookInput(payload);

    const book = await app.db.book.create({
      data: {
        ...normalizedPayload,
        slug,
      },
      select: adminBookSelect,
    });

    await writeAdminAuditLog(request, {
      action: "book.create",
      entityType: "book",
      entityId: book.id,
      afterData: book,
    });

    return reply.status(201).send({
      item: book,
    });
  });

  app.patch("/api/admin/books/:id", { preHandler: requireRole("ADMIN") }, async (request) => {
    const params = z.object({ id: z.string().uuid() }).parse(request.params);
    const payload = updateBookSchema.parse(request.body);
    const existingBook = await app.db.book.findUniqueOrThrow({
      where: {
        id: params.id,
      },
      select: adminBookSelect,
    });

    const data = {
      ...normalizeBookInput({
        title: payload.title ?? "",
        description: payload.description ?? "",
        shortDescription: payload.shortDescription,
        slug: payload.slug,
        sku: payload.sku,
        bookType: payload.bookType ?? BookType.DIGITAL,
        priceCents: payload.priceCents ?? 0,
        currency: payload.currency ?? "USD",
        coverImageAssetId: payload.coverImageAssetId,
        digitalFileAssetId: payload.digitalFileAssetId,
        inventoryQuantity: payload.inventoryQuantity,
        trackInventory: payload.trackInventory ?? false,
        allowBackorder: payload.allowBackorder ?? false,
      }),
    };

    const updateData = Object.fromEntries(
      Object.entries({
        ...(("title" in payload && payload.title !== undefined) ? { title: data.title } : {}),
        ...(("description" in payload && payload.description !== undefined) ? { description: data.description } : {}),
        ...(("shortDescription" in payload) ? { shortDescription: data.shortDescription } : {}),
        ...(("slug" in payload && payload.slug !== undefined) ? { slug: slugify(payload.slug) } : {}),
        ...(("sku" in payload) ? { sku: data.sku } : {}),
        ...(("bookType" in payload && payload.bookType !== undefined) ? { bookType: data.bookType } : {}),
        ...(("priceCents" in payload && payload.priceCents !== undefined) ? { priceCents: data.priceCents } : {}),
        ...(("currency" in payload && payload.currency !== undefined) ? { currency: data.currency } : {}),
        ...(("coverImageAssetId" in payload) ? { coverImageAssetId: data.coverImageAssetId } : {}),
        ...(("digitalFileAssetId" in payload) ? { digitalFileAssetId: data.digitalFileAssetId } : {}),
        ...(("inventoryQuantity" in payload || "trackInventory" in payload)
          ? { inventoryQuantity: data.inventoryQuantity }
          : {}),
        ...(("trackInventory" in payload && payload.trackInventory !== undefined) ? { trackInventory: data.trackInventory } : {}),
        ...(("allowBackorder" in payload && payload.allowBackorder !== undefined)
          ? { allowBackorder: data.allowBackorder }
          : {}),
      }).filter(([, value]) => value !== undefined),
    );

    const book = await app.db.book.update({
      where: {
        id: params.id,
      },
      data: updateData,
      select: adminBookSelect,
    });

    await writeAdminAuditLog(request, {
      action: "book.update",
      entityType: "book",
      entityId: book.id,
      beforeData: existingBook,
      afterData: book,
    });

    return {
      item: book,
    };
  });

  app.post("/api/admin/books/:id/publish", { preHandler: requireRole("ADMIN") }, async (request) => {
    const params = z.object({ id: z.string().uuid() }).parse(request.params);
    const payload = publishSchema.parse(request.body);

    const book = await app.db.book.update({
      where: {
        id: params.id,
      },
      data: {
        isPublished: payload.isPublished,
        publishedAt: payload.isPublished ? new Date() : null,
      },
      select: adminBookSelect,
    });

    await writeAdminAuditLog(request, {
      action: payload.isPublished ? "book.publish" : "book.unpublish",
      entityType: "book",
      entityId: book.id,
      afterData: book,
    });

    return {
      item: book,
    };
  });
};

export default booksRoutes;
