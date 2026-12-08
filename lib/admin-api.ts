import { getAdminToken, getApiBaseUrl } from "@/lib/admin-auth";

export type TourRoom = {
  id: string;
  name: string;
  pax: number;
  size: string;
  feature: string;
  price: number;
};

export type TourItineraryDay = {
  title: string;
  items: string[];
};

export type TourFaq = {
  q: string;
  a: string;
};

export type Tour = {
  id: number;
  name: string;
  slug: string;
  bay: string;
  pickup: string | null;
  price: number | null;
  seed: number;
  prompt: string | null;
  duration: "Day tour" | "Overnight Tour" | string;
  sea_route: string | null;
  category: "best-seller" | "package" | "regular" | string;
  rating: number;
  cabins: number;
  available_seats: number;
  reviews: number;
  overview: string | null;
  cover_image: string | null;
  gallery_images: string[];
  map_image: string | null;
  amenities: string[];
  types: string[];
  activities: string[];
  highlights: string[];
  included: string[];
  excluded: string[];
  facilities: string[];
  itinerary_2d1n: TourItineraryDay[];
  itinerary_3d2n: TourItineraryDay[];
  rooms: TourRoom[];
  faqs: TourFaq[];
  is_published: boolean;
  created_at?: string;
  updated_at?: string;
};

export type TourPayload = Omit<Tour, "id" | "created_at" | "updated_at">;

type ApiErrorBody = {
  message?: string;
  errors?: Record<string, string[]>;
};

export function getApiOrigin() {
  return getApiBaseUrl().replace(/\/api\/?$/, "");
}

export function getMediaUrl(path: string | null | undefined) {
  if (!path) return "";
  if (/^https?:\/\//i.test(path) || path.startsWith("blob:")) return path;
  const origin = getApiOrigin();
  return `${origin}${path.startsWith("/") ? path : `/${path}`}`;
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

  if (!res.ok) {
    const firstError = data.errors ? Object.values(data.errors)[0]?.[0] : undefined;
    throw new Error(firstError || data.message || "Request failed");
  }

  return data;
}

export async function uploadTourImages(
  files: File[],
  folder:
    | "tours"
    | "categories"
    | "news"
    | "destinations"
    | "home"
    | "about"
    | "contact" = "tours",
) {
  if (!files.length) return [] as string[];
  const body = new FormData();
  files.forEach((file) => body.append("images[]", file));
  body.append("folder", folder);
  const res = await adminFetch<{ urls: string[] }>("/admin/uploads/images", {
    method: "POST",
    body,
  });
  return res.urls;
}

export async function listTours(params?: { q?: string; page?: number }) {
  const search = new URLSearchParams();
  if (params?.q) search.set("q", params.q);
  if (params?.page) search.set("page", String(params.page));
  const qs = search.toString();
  return adminFetch<{
    data: Tour[];
    current_page: number;
    last_page: number;
    total: number;
  }>(`/admin/tours${qs ? `?${qs}` : ""}`);
}

export async function getTour(id: number | string) {
  return adminFetch<{ tour: Tour }>(`/admin/tours/${id}`);
}

export async function createTour(payload: TourPayload) {
  return adminFetch<{ message: string; tour: Tour }>("/admin/tours", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function updateTour(id: number | string, payload: TourPayload) {
  return adminFetch<{ message: string; tour: Tour }>(`/admin/tours/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export async function deleteTour(id: number | string) {
  return adminFetch<{ message: string }>(`/admin/tours/${id}`, {
    method: "DELETE",
  });
}

export function emptyTourPayload(): TourPayload {
  return {
    name: "",
    slug: "",
    bay: "Ha Long Bay",
    pickup: "Hanoi Old Quarters",
    price: 175,
    seed: 1,
    prompt: "",
    duration: "Overnight Tour",
    sea_route: "",
    category: "regular",
    rating: 5,
    cabins: 18,
    available_seats: 20,
    reviews: 0,
    overview: "",
    cover_image: null,
    gallery_images: [],
    map_image: null,
    amenities: [],
    types: ["Family"],
    activities: [],
    highlights: [],
    included: [],
    excluded: [],
    facilities: [],
    itinerary_2d1n: [{ title: "DAY 1", items: [""] }],
    itinerary_3d2n: [{ title: "DAY 1", items: [""] }],
    rooms: [
      {
        id: "deluxe-twin",
        name: "Deluxe Twin",
        pax: 2,
        size: "15 m2",
        feature: "Balcony",
        price: 175,
      },
    ],
    faqs: [{ q: "", a: "" }],
    is_published: true,
  };
}

export function tourToPayload(tour: Tour): TourPayload {
  return {
    name: tour.name,
    slug: tour.slug,
    bay: tour.bay,
    pickup: tour.pickup,
    price: tour.price,
    seed: tour.seed,
    prompt: tour.prompt,
    duration: tour.duration,
    sea_route: tour.sea_route,
    category: tour.category,
    rating: tour.rating,
    cabins: tour.cabins,
    available_seats: tour.available_seats ?? 0,
    reviews: tour.reviews,
    overview: tour.overview,
    cover_image: tour.cover_image || null,
    gallery_images: tour.gallery_images || [],
    map_image: tour.map_image || null,
    amenities: tour.amenities || [],
    types: tour.types || [],
    activities: tour.activities || [],
    highlights: tour.highlights || [],
    included: tour.included || [],
    excluded: tour.excluded || [],
    facilities: tour.facilities || [],
    itinerary_2d1n: tour.itinerary_2d1n || [],
    itinerary_3d2n: tour.itinerary_3d2n || [],
    rooms: tour.rooms || [],
    faqs: tour.faqs || [],
    is_published: tour.is_published,
  };
}
