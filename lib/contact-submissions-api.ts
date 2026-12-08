import { getApiBaseUrl } from "@/lib/admin-auth";

export type ContactSubmissionPayload = {
  name?: string;
  email: string;
  phone: string;
  message?: string;
  source?: string;
  website?: string;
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
  } & ApiErrorBody;
  if (res.status === 429) {
    throw new Error(data.message || "Too many requests. Please wait a few minutes and try again.");
  }
  if (!res.ok) throw new Error(parseError(data, "Submit failed"));
  return data;
}
