import type { Tour, TourFaq, TourItineraryDay, TourRoom } from "@/lib/admin-api";
import { getMediaUrl } from "@/lib/admin-api";
import { getApiBaseUrl } from "@/lib/admin-auth";
import type { CruiseDetail, ItineraryDay, RoomOption } from "@/data/cruise-detail";
import type { CruiseTour } from "@/data/cruises";

export type PublicTour = Tour;

export type CatalogTour = CruiseTour & {
  slug: string;
  cover_image: string | null;
  gallery_images: string[];
  facilities: string[];
};

export type DetailTour = CruiseDetail & {
  cover_image: string | null;
  gallery_images: string[];
  map_image: string | null;
  available_seats: number;
};

export type TourListParams = {
  q?: string;
  bay?: string;
  category?: string;
  duration?: string;
  types?: string;
  activities?: string;
  facilities?: string;
  min_price?: number;
  max_price?: number;
  rating?: number;
  sort?: string;
  page?: number;
  per_page?: number;
};

export type TourListResponse = {
  data: PublicTour[];
  current_page: number;
  last_page: number;
  total: number;
  per_page: number;
};

function asStringArray(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.map((v) => String(v)).filter(Boolean);
  }
  if (typeof value === "string" && value.trim()) {
    return value
      .split(/\n|,/)
      .map((v) => v.trim())
      .filter(Boolean);
  }
  return [];
}

export function mapPublicTourToCatalog(tour: PublicTour): CatalogTour {
  const duration =
    tour.duration === "Day tour" || tour.duration === "Overnight Tour"
      ? tour.duration
      : "Overnight Tour";
  const category =
    tour.category === "best-seller" ||
    tour.category === "package" ||
    tour.category === "regular"
      ? tour.category
      : "regular";

  return {
    id: String(tour.id),
    name: tour.name,
    bay: tour.bay,
    pickup: tour.pickup || "",
    price: tour.price,
    seed: tour.seed || 1,
    prompt: tour.prompt || tour.name,
    duration,
    amenities: asStringArray(tour.amenities),
    seaRoute: tour.sea_route || "",
    category,
    types: asStringArray(tour.types),
    activities: asStringArray(tour.activities),
    rating: tour.rating || 5,
    slug: tour.slug,
    cover_image: tour.cover_image || null,
    gallery_images: asStringArray(tour.gallery_images),
    facilities: asStringArray(tour.facilities),
  };
}

export function tourCoverSrc(tour: Pick<CatalogTour, "cover_image" | "prompt" | "seed">) {
  if (tour.cover_image) return getMediaUrl(tour.cover_image);
  return null;
}

export function defaultDayTourItinerary(bay: string): ItineraryDay[] {
  const place = bay.trim() || "the bay";
  return [
    {
      title: `DAY TOUR: HANOI - ${place.toUpperCase()}`,
      items: [
        "07:45-08:30 | Our bus will pick you up from your hotel in Hanoi Old Quarters.",
        "11:45 – 12:00 | Boarding – enjoy welcome drink, cruise briefing and safety instructions.",
        "12:30 – 13:30 | Lunch while cruising towards the bay.",
        `13:30 – 15:30 | Cruise through quiet scenic areas of ${place}.`,
        "15:30 | Visit a renowned cave, or join kayaking / swimming if weather permits.",
        "16:30 | Return to the pier and wait for transfer back.",
        "20:00 – 20:30 | Drop-off at your hotel in Hanoi Old Quarters.",
      ],
    },
  ];
}

export function normalizeDayTourItinerary(
  duration: string | undefined,
  bay: string,
  itinerary: ItineraryDay[],
): ItineraryDay[] {
  if (duration !== "Day tour") return itinerary;
  const overnight = itinerary.some((day) => /DAY\s*[2-9]/i.test(day.title)) || itinerary.length > 1;
  if (!overnight && itinerary.length === 1) return itinerary;
  return defaultDayTourItinerary(bay);
}

function asItinerary(value: unknown): ItineraryDay[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((day) => {
      const item = day as TourItineraryDay;
      return {
        title: String(item?.title || ""),
        items: asStringArray(item?.items),
      };
    })
    .filter((day) => day.title);
}

function asRooms(value: unknown): RoomOption[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((room) => {
      const item = room as TourRoom;
      return {
        id: String(item?.id || ""),
        name: String(item?.name || ""),
        pax: Number(item?.pax || 1),
        size: String(item?.size || ""),
        feature: String(item?.feature || ""),
        price: Number(item?.price || 0),
      };
    })
    .filter((room) => room.id && room.name);
}

function asFaqs(value: unknown): { q: string; a: string }[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((faq) => {
      const item = faq as TourFaq;
      return {
        q: String(item?.q || ""),
        a: String(item?.a || ""),
      };
    })
    .filter((faq) => faq.q && faq.a);
}

export function mapPublicTourToDetail(tour: PublicTour): DetailTour {
  const base = mapPublicTourToCatalog(tour);
  return {
    ...base,
    cabins: tour.cabins || 18,
    available_seats: tour.available_seats ?? 0,
    reviews: tour.reviews || 0,
    overview: tour.overview || "",
    highlights: asStringArray(tour.highlights),
    included: asStringArray(tour.included),
    excluded: asStringArray(tour.excluded),
    facilities: asStringArray(tour.facilities),
    itinerary2d1n: normalizeDayTourItinerary(
      base.duration,
      tour.bay,
      asItinerary(tour.itinerary_2d1n),
    ),
    itinerary3d2n: base.duration === "Day tour" ? [] : asItinerary(tour.itinerary_3d2n),
    rooms: asRooms(tour.rooms),
    faqs: asFaqs(tour.faqs),
    cover_image: tour.cover_image || null,
    gallery_images: asStringArray(tour.gallery_images),
    map_image: tour.map_image || null,
  };
}

export async function fetchPublicTours(params: TourListParams = {}) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") return;
    search.set(key, String(value));
  });

  const qs = search.toString();
  const res = await fetch(`${getApiBaseUrl()}/tours${qs ? `?${qs}` : ""}`, {
    headers: { Accept: "application/json" },
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error("Failed to load tours");
  }

  return (await res.json()) as TourListResponse;
}

export async function fetchPublicTourBySlug(slug: string) {
  const res = await fetch(`${getApiBaseUrl()}/tours/${encodeURIComponent(slug)}`, {
    headers: { Accept: "application/json" },
    cache: "no-store",
  });

  if (res.status === 404) return null;
  if (!res.ok) throw new Error("Failed to load tour");

  return (await res.json()) as {
    tour: PublicTour;
    related: PublicTour[];
  };
}
