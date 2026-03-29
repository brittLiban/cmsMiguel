import { cookies } from "next/headers";

const normalizeApiBaseUrl = (value?: string) => {
  const fallback = "http://localhost/api";

  if (!value) {
    return fallback;
  }

  const trimmed = value.replace(/\/+$/, "");
  return trimmed.endsWith("/api") ? trimmed : `${trimmed}/api`;
};

const apiBaseUrl = normalizeApiBaseUrl(
  process.env.API_INTERNAL_URL || process.env.API_PUBLIC_URL || process.env.NEXT_PUBLIC_API_URL,
);

export async function apiFetch<T>(path: string, init?: RequestInit, fallback?: T): Promise<T> {
  try {
    const response = await fetch(`${apiBaseUrl}${path}`, {
      ...init,
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error(`API request failed with status ${response.status}`);
    }

    return (await response.json()) as T;
  } catch (error) {
    if (fallback !== undefined) {
      return fallback;
    }

    throw error;
  }
}

export async function apiServerFetch<T>(path: string, init?: RequestInit, fallback?: T): Promise<T> {
  const cookieStore = await cookies();
  const cookieHeader = cookieStore
    .getAll()
    .map((cookie) => `${cookie.name}=${cookie.value}`)
    .join("; ");

  return apiFetch<T>(
    path,
    {
      ...init,
      headers: {
        ...(init?.headers || {}),
        ...(cookieHeader ? { cookie: cookieHeader } : {}),
      },
    },
    fallback,
  );
}

export type BookListResponse = {
  items: Array<{
    id: string;
    slug: string;
    title: string;
    description: string;
    shortDescription?: string | null;
    priceCents: number;
    currency: string;
    bookType: string;
    isPublished?: boolean;
    coverImageAsset?: {
      objectKey: string;
    } | null;
  }>;
};

export type OrderListResponse = {
  items: Array<{
    id: string;
    orderNumber: string;
    status: string;
    paymentStatus: string;
    fulfillmentStatus: string;
    totalCents: number;
    currency: string;
    createdAt: string;
    items: Array<{
      id: string;
      titleSnapshot: string;
      quantity: number;
      bookTypeSnapshot: string;
      fulfilledAt?: string | null;
    }>;
  }>;
};

export type CartResponse = {
  item: {
    id: string;
    items: Array<{
      id: string;
      quantity: number;
      unitPriceCents: number;
      book: {
        id: string;
        title: string;
        bookType: string;
      };
    }>;
  };
  totals: {
    subtotalCents: number;
    totalCents: number;
  };
};

export type AdminStatsResponse = {
  totalOrders: number;
  totalSalesCents: number;
  customerCount: number;
  publishedBookCount: number;
};

export type AdminBooksResponse = BookListResponse;
