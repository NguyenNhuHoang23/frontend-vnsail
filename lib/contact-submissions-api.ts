import { getAdminToken, getApiBaseUrl } from "@/lib/admin-auth";

export type ContactSubmission = {
  id: number;
  name: string | null;
  email: string;
  phone: string;
  message: string | null;
  source: string;
  status: "new" | "read" | "replied" | "archived" | string;
  created_at?: string;
  updated_at?: string;
};

export type ContactSubmissionPayload = {
  name?: string;
  email: string;
  phone: string;
  message?: string;
  source?: string;
};

export type ContactSubmissionListResponse = {
  data: ContactSubmission[];
  current_page: number;
  last_page: number;
  total: number;
  per_page: number;
};

type ApiErrorBody = {
  message?: string;
  errors?: Record<string, string[]>;
};

function parseError(data: ApiErrorBody, fallback: string) {
  const firstError = data.errors ? Object.values(data.errors)[0]?.[0] : undefined;
  return firstError || data.message || fallback;
}

export async function createContactSubmission(payload: ContactSubmissionPayload) {
  const res = await fetch(`${getApiBaseUrl()}/contacts`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
  const data = (await res.json().catch(() => ({}))) as {
    message?: string;
    contact?: ContactSubmission;
  } & ApiErrorBody;
  if (!res.ok) throw new Error(parseError(data, "Submit failed"));
  return data;
}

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
  if (!res.ok) throw new Error(parseError(data, "Request failed"));
  return data;
}

export async function listContactSubmissions(params: {
  q?: string;
  status?: string;
  source?: string;
  page?: number;
  per_page?: number;
} = {}) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") return;
    search.set(key, String(value));
  });
  const qs = search.toString();
  return adminFetch<ContactSubmissionListResponse>(
    `/admin/contacts${qs ? `?${qs}` : ""}`,
  );
}

export async function getContactSubmission(id: number) {
  return adminFetch<{ contact: ContactSubmission }>(`/admin/contacts/${id}`);
}

export async function updateContactSubmissionStatus(
  id: number,
  status: ContactSubmission["status"],
) {
  return adminFetch<{ message: string; contact: ContactSubmission }>(
    `/admin/contacts/${id}/status`,
    {
      method: "PATCH",
      body: JSON.stringify({ status }),
    },
  );
}
