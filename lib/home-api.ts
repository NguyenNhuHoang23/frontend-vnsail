import { getMediaUrl, uploadTourImages } from "@/lib/admin-api";
import { getAdminToken, getApiBaseUrl } from "@/lib/admin-auth";

export type HomeSectionCopy = {
  title?: string;
  description?: string;
  cta?: string;
};

export type HomePackageItem = {
  title: string;
  image: string | null;
};

export type HomeSpecialist = {
  name: string;
  role: string | null;
  quote: string | null;
  image: string | null;
  tiktok_url?: string | null;
};

export type HomeReview = {
  name: string;
  date: string | null;
  rating: number;
  text: string | null;
  image: string | null;
  tiktok_url?: string | null;
};

export type HomeSections = {
  best_sellers?: HomeSectionCopy;
  halong?: HomeSectionCopy;
  lanha?: HomeSectionCopy;
  baitulong?: HomeSectionCopy;
  packages?: HomeSectionCopy;
  blog?: HomeSectionCopy;
  reviews?: HomeSectionCopy;
  specialists?: HomeSectionCopy;
};

export type HomeHeroMediaType = "image" | "video";

export type HomeSettings = {
  id: number;
  hero_title: string | null;
  hero_image: string | null;
  hero_media_type: HomeHeroMediaType | string | null;
  hero_video_url: string | null;
  trust_items: string[];
  sections: HomeSections;
  packages: HomePackageItem[];
  specialists: HomeSpecialist[];
  reviews: HomeReview[];
  created_at?: string;
  updated_at?: string;
};

export type HomePayload = {
  hero_title: string;
  hero_image: string | null;
  hero_media_type: HomeHeroMediaType;
  hero_video_url: string | null;
  trust_items: string[];
  sections: HomeSections;
  packages: HomePackageItem[];
  specialists: HomeSpecialist[];
  reviews: HomeReview[];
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

export const defaultHomeSettings: HomeSettings = {
  id: 0,
  hero_title:
    "Emerald Waters of the Gulf of Tonkin, Booking all cruise with best price here",
  hero_image: "/img/destinationBg32.webp",
  hero_media_type: "image",
  hero_video_url: null,
  trust_items: [
    "Money Back Guarantee",
    "Best Price Guaranteed",
    "Customizable By Local Experts",
  ],
  sections: {
    best_sellers: {
      title: "Top 10 best seller cruise 2025",
      description:
        "Booking a cruise through VNSAILS guarantees both reliability and the best prices on the market.",
    },
    halong: {
      title: "Cruise tours of Halong Bay",
      description:
        "Halong Bay cruises offer a unique way to explore the stunning limestone islands and crystal-clear waters, providing an unforgettable experience.",
    },
    lanha: {
      title: "Cruise tours of Lanha Bay",
      description:
        "Lan Ha Bay, located next to the famous Halong Bay, is a hidden gem known for its tranquil beauty and numerous outdoor activities.",
    },
    baitulong: {
      title: "Cruise tours of Baitulong Bay",
      description:
        "Bai Tu Long Bay is a peaceful and less touristy destination, offering a tranquil escape from the crowds.",
    },
    packages: {
      title: "Package tour",
      description:
        "Choose the destinations you love, and we will offer a tailored package tour. Whether you're seeking adventure, relaxation, or cultural exploration, we have the perfect tour for you.",
      cta: "Contact Now",
    },
    blog: {
      title: "The essence of Vietnam Ha Long Bay tours",
      description: "Follow us to track the endless journey of exploring Vietnam:",
    },
    reviews: {
      title: "Customer reviews",
    },
    specialists: {
      title: "Our Local Travel Specialists",
      description:
        "With heart, local insight, and genuine care, we're here to help you craft the perfect Halong Bay cruise experience.",
      cta: "Contact Now",
    },
  },
  packages: [
    { title: "Hanoi – Ha Long – Ninh Binh", image: null },
    { title: "Cat Ba Adventure Escape", image: null },
    { title: "Luxury Overnight Retreat", image: null },
  ],
  specialists: [
    {
      name: "Ms. Sunny",
      role: "Sale",
      quote:
        "Welcome to Vietnam! We always greet you with the most wonderful experiences at Ha Long Bay and many other impressive destinations.",
      image: null,
      tiktok_url: null,
    },
  ],
  reviews: [
    {
      name: "Alex M",
      date: "2025-02-07",
      rating: 5,
      text: "A nice getaway for a few days. The food was great at each meal and abundant.",
      image: null,
      tiktok_url: null,
    },
  ],
};

/** Extract TikTok video id from common share / watch URLs. */
export function parseTikTokVideoId(url: string): string | null {
  const trimmed = url.trim();
  if (!trimmed) return null;
  const patterns = [
    /tiktok\.com\/@[^/]+\/video\/(\d+)/i,
    /tiktok\.com\/video\/(\d+)/i,
    /tiktok\.com\/embed\/v2\/(\d+)/i,
    /tiktok\.com\/v\/(\d+)/i,
    /\/video\/(\d+)/i,
  ];
  for (const pattern of patterns) {
    const match = trimmed.match(pattern);
    if (match?.[1]) return match[1];
  }
  return null;
}

export function tikTokEmbedSrc(url: string): string | null {
  const id = parseTikTokVideoId(url);
  return id ? `https://www.tiktok.com/embed/v2/${id}` : null;
}

export function homeImageUrl(path: string | null | undefined, fallback = "") {
  if (!path) return fallback;
  return getMediaUrl(path) || path;
}

export function homeToPayload(home: HomeSettings): HomePayload {
  return {
    hero_title: home.hero_title || "",
    hero_image: home.hero_image,
    hero_media_type: home.hero_media_type === "video" ? "video" : "image",
    hero_video_url: home.hero_video_url || null,
    trust_items: home.trust_items?.length ? [...home.trust_items] : [""],
    sections: {
      best_sellers: { ...(home.sections?.best_sellers || {}) },
      halong: { ...(home.sections?.halong || {}) },
      lanha: { ...(home.sections?.lanha || {}) },
      baitulong: { ...(home.sections?.baitulong || {}) },
      packages: { ...(home.sections?.packages || {}) },
      blog: { ...(home.sections?.blog || {}) },
      reviews: { ...(home.sections?.reviews || {}) },
      specialists: { ...(home.sections?.specialists || {}) },
    },
    packages: home.packages?.length
      ? home.packages.map((p) => ({ title: p.title, image: p.image }))
      : [{ title: "", image: null }],
    specialists: home.specialists?.length
      ? home.specialists.map((s) => ({
          name: s.name,
          role: s.role || "",
          quote: s.quote || "",
          image: s.image,
          tiktok_url: s.tiktok_url || "",
        }))
      : [{ name: "", role: "", quote: "", image: null, tiktok_url: "" }],
    reviews: home.reviews?.length
      ? home.reviews.map((r) => ({
          name: r.name,
          date: r.date || "",
          rating: r.rating || 5,
          text: r.text || "",
          image: r.image,
          tiktok_url: r.tiktok_url || "",
        }))
      : [{ name: "", date: "", rating: 5, text: "", image: null, tiktok_url: "" }],
  };
}

export async function uploadHomeImages(files: File[]) {
  return uploadTourImages(files, "home");
}

export async function uploadHomeVideos(files: File[]) {
  if (!files.length) return [] as string[];
  const body = new FormData();
  files.forEach((file) => body.append("videos[]", file));
  body.append("folder", "home");
  return adminFetch<{ urls: string[] }>("/admin/uploads/videos", {
    method: "POST",
    body,
  }).then((res) => res.urls);
}

export async function fetchPublicHome() {
  const res = await fetch(`${getApiBaseUrl()}/home`, {
    headers: { Accept: "application/json" },
    cache: "no-store",
  });
  if (!res.ok) throw new Error("Failed to load home settings");
  return (await res.json()) as { home: HomeSettings };
}

export async function getAdminHome() {
  return adminFetch<{ home: HomeSettings }>("/admin/home");
}

export async function updateHome(payload: HomePayload) {
  return adminFetch<{ message: string; home: HomeSettings }>("/admin/home", {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}
