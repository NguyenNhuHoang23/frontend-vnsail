import { getMediaUrl, uploadTourImages } from "@/lib/admin-api";
import { getAdminToken, getApiBaseUrl } from "@/lib/admin-auth";

export const NEWS_CATEGORIES = [
  "Cruise Travel Experience",
  "Cruises news",
  "Entertainment",
  "Life Style",
] as const;

export type NewsCategory = (typeof NEWS_CATEGORIES)[number];

export type NewsItem = {
  id: number;
  title: string;
  slug: string;
  category: NewsCategory | string;
  excerpt: string | null;
  cover_image: string | null;
  content: string | null;
  is_published: boolean;
  published_at: string | null;
  sort_order: number;
  created_at?: string;
  updated_at?: string;
};

export type NewsPayload = {
  title: string;
  slug: string;
  category: NewsCategory | string;
  excerpt: string;
  cover_image: string | null;
  content: string;
  is_published: boolean;
  published_at?: string | null;
  sort_order: number;
};

type ApiErrorBody = {
  message?: string;
  errors?: Record<string, string[]>;
};

async function adminFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const token = getAdminToken();
  if (!token) throw new Error("Not authenticated");

  const headers = new Headers(init?.headers || {});
  headers.set("Accept", "application/json");
  headers.set("Authorization", `Bearer ${token}`);
  if (init?.body && !(init.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const res = await fetch(`${getApiBaseUrl()}${path}`, {
    ...init,
    headers,
    cache: "no-store",
  });

  const data = (await res.json().catch(() => ({}))) as T & ApiErrorBody;
  if (!res.ok) {
    const firstError = data.errors ? Object.values(data.errors)[0]?.[0] : undefined;
    throw new Error(firstError || data.message || "Request failed");
  }
  return data;
}

export function newsImageUrl(path: string | null | undefined) {
  return getMediaUrl(path);
}

export function emptyNewsPayload(): NewsPayload {
  return {
    title: "",
    slug: "",
    category: "Cruises news",
    excerpt: "",
    cover_image: null,
    content: "",
    is_published: true,
    sort_order: 0,
  };
}

export function newsToPayload(news: NewsItem): NewsPayload {
  return {
    title: news.title,
    slug: news.slug,
    category: news.category,
    excerpt: news.excerpt || "",
    cover_image: news.cover_image,
    content: news.content || "",
    is_published: news.is_published,
    published_at: news.published_at,
    sort_order: news.sort_order,
  };
}

export async function uploadNewsImages(files: File[]) {
  return uploadTourImages(files, "news");
}

export async function fetchPublicNews(params?: {
  q?: string;
  category?: string;
  page?: number;
  per_page?: number;
}) {
  const search = new URLSearchParams();
  Object.entries(params || {}).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") return;
    search.set(key, String(value));
  });
  const qs = search.toString();
  const res = await fetch(`${getApiBaseUrl()}/news${qs ? `?${qs}` : ""}`, {
    headers: { Accept: "application/json" },
    cache: "no-store",
  });
  if (!res.ok) throw new Error("Failed to load news");
  return (await res.json()) as {
    data: NewsItem[];
    total: number;
    current_page: number;
    last_page: number;
  };
}

export async function fetchPublicNewsBySlug(slug: string) {
  const res = await fetch(`${getApiBaseUrl()}/news/${encodeURIComponent(slug)}`, {
    headers: { Accept: "application/json" },
    cache: "no-store",
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error("Failed to load news");
  return (await res.json()) as { news: NewsItem; related: NewsItem[] };
}

export async function listAdminNews(params?: { q?: string; category?: string }) {
  const search = new URLSearchParams();
  if (params?.q) search.set("q", params.q);
  if (params?.category) search.set("category", params.category);
  const qs = search.toString();
  return adminFetch<{ data: NewsItem[]; total: number }>(
    `/admin/news${qs ? `?${qs}` : ""}`,
  );
}

export async function getAdminNews(id: number | string) {
  return adminFetch<{ news: NewsItem }>(`/admin/news/${id}`);
}

export async function createNews(payload: NewsPayload) {
  return adminFetch<{ message: string; news: NewsItem }>("/admin/news", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function updateNews(id: number | string, payload: NewsPayload) {
  return adminFetch<{ message: string; news: NewsItem }>(`/admin/news/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export async function deleteNews(id: number | string) {
  return adminFetch<{ message: string }>(`/admin/news/${id}`, {
    method: "DELETE",
  });
}
