import { getApiBaseUrl } from "@/lib/admin-auth";
import { getAdminToken } from "@/lib/admin-auth";
import { getMediaUrl } from "@/lib/admin-api";

export type Category = {
  id: number;
  title: string;
  slug: string;
  description: string | null;
  image: string | null;
  sort_order: number;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
};

export type CategoryPayload = {
  title: string;
  slug: string;
  description: string;
  image: string | null;
  sort_order: number;
  is_active: boolean;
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

export function categoryImageUrl(path: string | null | undefined) {
  return getMediaUrl(path);
}

export function emptyCategoryPayload(): CategoryPayload {
  return {
    title: "",
    slug: "",
    description: "",
    image: null,
    sort_order: 0,
    is_active: true,
  };
}

export function categoryToPayload(category: Category): CategoryPayload {
  return {
    title: category.title,
    slug: category.slug,
    description: category.description || "",
    image: category.image,
    sort_order: category.sort_order,
    is_active: category.is_active,
  };
}

export async function fetchPublicCategories() {
  const res = await fetch(`${getApiBaseUrl()}/categories`, {
    headers: { Accept: "application/json" },
    cache: "no-store",
  });
  if (!res.ok) throw new Error("Failed to load categories");
  return (await res.json()) as { data: Category[] };
}

export async function listAdminCategories(params?: { q?: string }) {
  const search = new URLSearchParams();
  if (params?.q) search.set("q", params.q);
  const qs = search.toString();
  return adminFetch<{
    data: Category[];
    total: number;
  }>(`/admin/categories${qs ? `?${qs}` : ""}`);
}

export async function getAdminCategory(id: number | string) {
  return adminFetch<{ category: Category }>(`/admin/categories/${id}`);
}

export async function createCategory(payload: CategoryPayload) {
  return adminFetch<{ message: string; category: Category }>("/admin/categories", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function updateCategory(id: number | string, payload: CategoryPayload) {
  return adminFetch<{ message: string; category: Category }>(`/admin/categories/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export async function deleteCategory(id: number | string) {
  return adminFetch<{ message: string }>(`/admin/categories/${id}`, {
    method: "DELETE",
  });
}
