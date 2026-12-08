import { getAdminToken, getApiBaseUrl } from "@/lib/admin-auth";

export type BookingRoom = {
  id: string;
  name: string;
  qty: number;
  pax?: number;
  price?: number;
};

export type Booking = {
  id: number;
  tour_id: number | null;
  tour_slug: string | null;
  tour_name: string | null;
  tour_option: string | null;
  rooms: BookingRoom[];
  name: string;
  email: string;
  phone: string;
  adults: number;
  children: number;
  infants: number;
  pax_label: string | null;
  pickup: string | null;
  departure_date: string | null;
  pickup_bus: string | null;
  pickup_address: string | null;
  dropoff: string | null;
  end_date: string | null;
  dropoff_bus: string | null;
  dropoff_address: string | null;
  messenger: string | null;
  total_price: number | null;
  status: "pending" | "contacted" | "confirmed" | "cancelled" | string;
  type?: "booking" | "check" | string;
  payment_method?: string | null;
  payment_ref?: string | null;
  payment_txn_no?: string | null;
  paid_amount_vnd?: number | null;
  paid_at?: string | null;
  created_at?: string;
  updated_at?: string;
  tour?: { id: number; name: string; slug: string; bay?: string } | null;
};

export type BookingPayload = {
  tour_id?: number | null;
  tour_slug?: string;
  tour_name?: string;
  tour_option?: string;
  rooms?: BookingRoom[];
  name: string;
  email: string;
  phone: string;
  adults: number;
  children?: number;
  infants?: number;
  pax_label?: string;
  pickup: string;
  departure_date: string;
  pickup_bus: string;
  pickup_address: string;
  dropoff: string;
  end_date: string;
  dropoff_bus: string;
  dropoff_address: string;
  messenger?: string;
  total_price?: number;
  website?: string;
};

export type BookingListResponse = {
  data: Booking[];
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

export async function checkoutBooking(payload: BookingPayload) {
  const res = await fetch(`${getApiBaseUrl()}/bookings/checkout`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
  const data = (await res.json().catch(() => ({}))) as {
    message?: string;
    payment_url?: string;
    merch_txn_ref?: string;
    amount_usd?: number;
    amount_vnd?: number;
  } & ApiErrorBody;
  if (!res.ok) throw new Error(parseError(data, "Unable to start payment"));
  if (!data.payment_url) throw new Error("Missing OnePay payment URL");
  return data as {
    message?: string;
    payment_url: string;
    merch_txn_ref: string;
    amount_usd?: number;
    amount_vnd?: number;
  };
}

export async function checkTourBooking(payload: BookingPayload) {
  const res = await fetch(`${getApiBaseUrl()}/bookings/check`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
  const data = (await res.json().catch(() => ({}))) as {
    message?: string;
    booking?: Booking;
  } & ApiErrorBody;
  if (res.status === 429) {
    throw new Error(data.message || "Too many requests. Please wait a few minutes and try again.");
  }
  if (!res.ok) throw new Error(parseError(data, "Unable to submit check tour request"));
  return data;
}

/** @deprecated Use checkoutBooking — booking is created after OnePay success */
export async function createBooking(payload: BookingPayload) {
  return checkoutBooking(payload);
}

export async function getPaymentStatus(ref: string) {
  const res = await fetch(
    `${getApiBaseUrl()}/payments/onepay/status/${encodeURIComponent(ref)}`,
    {
      headers: { Accept: "application/json" },
      cache: "no-store",
    },
  );
  const data = (await res.json().catch(() => ({}))) as {
    session?: {
      merch_txn_ref: string;
      status: string;
      amount_vnd: number;
      amount_usd: number | null;
      vpc_txn_response_code: string | null;
      vpc_message: string | null;
      booking_id: number | null;
      paid_at: string | null;
    };
    booking?: Booking | null;
  } & ApiErrorBody;
  if (!res.ok) throw new Error(parseError(data, "Unable to load payment status"));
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

export async function listBookings(params: {
  q?: string;
  status?: string;
  page?: number;
  per_page?: number;
} = {}) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") return;
    search.set(key, String(value));
  });
  const qs = search.toString();
  return adminFetch<BookingListResponse>(`/admin/bookings${qs ? `?${qs}` : ""}`);
}

export async function getBooking(id: number) {
  return adminFetch<{ booking: Booking }>(`/admin/bookings/${id}`);
}

export async function updateBookingStatus(
  id: number,
  status: Booking["status"],
) {
  return adminFetch<{ message: string; booking: Booking }>(
    `/admin/bookings/${id}/status`,
    {
      method: "PATCH",
      body: JSON.stringify({ status }),
    },
  );
}

export async function deleteBooking(id: number) {
  return adminFetch<{ message: string }>(`/admin/bookings/${id}`, {
    method: "DELETE",
  });
}

export async function deleteBookings(ids: number[]) {
  return adminFetch<{ message: string; deleted: number }>("/admin/bookings/delete-many", {
    method: "POST",
    body: JSON.stringify({ ids }),
  });
}

export async function deleteAllBookings() {
  return adminFetch<{ message: string; deleted: number }>("/admin/bookings/all", {
    method: "DELETE",
  });
}
