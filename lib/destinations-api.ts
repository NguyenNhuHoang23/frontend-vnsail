import { getMediaUrl, uploadTourImages } from "@/lib/admin-api";
import { getAdminToken, getApiBaseUrl } from "@/lib/admin-auth";

export type Destination = {
  id: number;
  name: string;
  slug: string;
  tagline: string | null;
  description: string | null;
  image: string | null;
  highlights: string[];
  bay_match: string[];
  cruise_count: number;
  show_on_home: boolean;
  sort_order: number;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
};

export type DestinationPayload = {
  name: string;
  slug: string;
  tagline: string;
  description: string;
  image: string | null;
  highlights: string[];
  bay_match: string[];
  cruise_count: number;
  show_on_home: boolean;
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

export function destinationImageUrl(path: string | null | undefined) {
  return getMediaUrl(path);
}

export function emptyDestinationPayload(): DestinationPayload {
  return {
    name: "",
    slug: "",
    tagline: "",
    description: "",
    image: null,
    highlights: [""],
    bay_match: [""],
    cruise_count: 0,
    show_on_home: false,
    sort_order: 0,
    is_active: true,
  };
}

export function destinationToPayload(item: Destination): DestinationPayload {
  return {
    name: item.name,
    slug: item.slug,
    tagline: item.tagline || "",
    description: item.description || "",
    image: item.image,
    highlights: item.highlights?.length ? item.highlights : [""],
    bay_match: item.bay_match?.length ? item.bay_match : [""],
    cruise_count: item.cruise_count || 0,
    show_on_home: item.show_on_home,
    sort_order: item.sort_order,
    is_active: item.is_active,
  };
}

export async function uploadDestinationImages(files: File[]) {
  return uploadTourImages(files, "destinations");
}

export async function fetchPublicDestinations(params?: {
  home?: boolean;
  q?: string;
}) {
  const search = new URLSearchParams();
  if (params?.home !== undefined) search.set("home", String(params.home));
  if (params?.q) search.set("q", params.q);
  const qs = search.toString();
  const res = await fetch(`${getApiBaseUrl()}/destinations${qs ? `?${qs}` : ""}`, {
    headers: { Accept: "application/json" },
    cache: "no-store",
  });
  if (!res.ok) throw new Error("Failed to load destinations");
  return (await res.json()) as { data: Destination[] };
}

export async function fetchPublicDestinationBySlug(slug: string) {
  const res = await fetch(
    `${getApiBaseUrl()}/destinations/${encodeURIComponent(slug)}`,
    {
      headers: { Accept: "application/json" },
      cache: "no-store",
    },
  );
  if (res.status === 404) return null;
  if (!res.ok) throw new Error("Failed to load destination");
  return (await res.json()) as { destination: Destination };
}

export async function listAdminDestinations(params?: { q?: string }) {
  const search = new URLSearchParams();
  if (params?.q) search.set("q", params.q);
  const qs = search.toString();
  return adminFetch<{ data: Destination[]; total: number }>(
    `/admin/destinations${qs ? `?${qs}` : ""}`,
  );
}

export async function getAdminDestination(id: number | string) {
  return adminFetch<{ destination: Destination }>(`/admin/destinations/${id}`);
}

export async function createDestination(payload: DestinationPayload) {
  return adminFetch<{ message: string; destination: Destination }>(
    "/admin/destinations",
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );
}

export async function updateDestination(
  id: number | string,
  payload: DestinationPayload,
) {
  return adminFetch<{ message: string; destination: Destination }>(
    `/admin/destinations/${id}`,
    {
      method: "PUT",
      body: JSON.stringify(payload),
    },
  );
}

export async function deleteDestination(id: number | string) {
  return adminFetch<{ message: string }>(`/admin/destinations/${id}`, {
    method: "DELETE",
  });
}
