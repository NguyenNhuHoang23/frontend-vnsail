import { getMediaUrl, uploadTourImages } from "@/lib/admin-api";
import { getAdminToken, getApiBaseUrl } from "@/lib/admin-auth";

export type AboutTextBlock = {
  title?: string;
  badge?: string;
  image?: string | null;
  paragraphs?: string[];
  text?: string;
  cta?: string;
};

export type AboutWhy = {
  title?: string;
  center_text?: string;
  left_image?: string | null;
  right_image?: string | null;
  items?: { title: string; text: string }[];
};

export type AboutSteps = {
  title?: string;
  footer?: string;
  cta?: string;
  items?: { step: string; title: string; text: string }[];
};

export type AboutReviews = {
  title?: string;
  items?: { name: string; text: string }[];
};

export type AboutGallery = {
  title?: string;
  images?: string[];
};

export type AboutHeroMediaType = "image" | "video";

export type AboutSettings = {
  id: number;
  hero_title: string | null;
  hero_subtitle: string | null;
  hero_image: string | null;
  hero_media_type: AboutHeroMediaType | string | null;
  hero_video_url: string | null;
  about_block: AboutTextBlock;
  love_block: AboutTextBlock;
  mission: AboutTextBlock;
  why: AboutWhy;
  steps: AboutSteps;
  memory: AboutTextBlock;
  reviews: AboutReviews;
  top_cruises_title: string | null;
  gallery: AboutGallery;
  created_at?: string;
  updated_at?: string;
};

export type AboutPayload = {
  hero_title: string;
  hero_subtitle: string;
  hero_image: string | null;
  hero_media_type: AboutHeroMediaType;
  hero_video_url: string | null;
  about_block: AboutTextBlock;
  love_block: AboutTextBlock;
  mission: AboutTextBlock;
  why: AboutWhy;
  steps: AboutSteps;
  memory: AboutTextBlock;
  reviews: AboutReviews;
  top_cruises_title: string;
  gallery: AboutGallery;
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

export const defaultAboutSettings: AboutSettings = {
  id: 0,
  hero_title: "We are VNSAILS",
  hero_subtitle: "Unlock the Magic of Halong Bay We Guide the Way!",
  hero_image: "/img/destinationBg32.webp",
  hero_media_type: "image",
  hero_video_url: null,
  about_block: {
    title: "About us",
    badge: "All VNSAILS About",
    image: "/img/image_1863.webp",
    paragraphs: [
      "VNSAILS is one of the most trusted Vietnam yachting & cruise platforms, offering travelers the easiest way to book cruises to Ha Long Bay — the UNESCO World Heritage Site.",
      "As you visit our website, get ready for a virtual adventure through hundreds of luxury cruises, where we will show you the best part of Ha Long Bay.",
    ],
  },
  love_block: {
    title: "We love what we do!",
    image: "/img/image_1864.webp",
    paragraphs: [
      "We're proud of the breathtaking landscape and culture of Ha Long Bay Vietnam, so we do our best to ensure you will love it while traveling with us.",
      "At the moment you contact us, our consultant will assist you with well-trained skills for the best suggestions.",
    ],
  },
  mission: {
    title: "Our mission",
    text: "Our mission is simple: To make booking your perfect Ha Long Bay cruise easy, reliable, and perfectly suited to your preferences and budget.",
    image: "/img/destinationBg32.webp",
  },
  why: {
    title: "Why choose us?",
    center_text: "Trusted local experts for Ha Long Bay cruises",
    left_image: "/img/image_1863.webp",
    right_image: "/img/image_1864.webp",
    items: [],
  },
  steps: {
    title: "Get ready for an amazing Ha Long Bay cruise adventure!",
    footer:
      "Get assistance when you need it. Our VNSAILS team is here to answer your questions and provide support before, during, and after your trip!",
    cta: "Contact Now",
    items: [],
  },
  memory: {
    title: "Our team is more than just travel experts, we're memory makers",
    image: "/img/image_1863.webp",
    cta: "Chat with us",
    paragraphs: [],
  },
  reviews: {
    title: "Customer reviews",
    items: [],
  },
  top_cruises_title: "Our Top 5 Cruises",
  gallery: {
    title: "Happy moments",
    images: [
      "/img/destinationBg32.webp",
      "/img/image_1863.webp",
      "/img/image_1864.webp",
      "/img/destinationBg.webp",
    ],
  },
};

export function aboutImageUrl(path: string | null | undefined, fallback = "") {
  if (!path) return fallback;
  if (path.startsWith("/img/")) return path;
  return getMediaUrl(path) || path;
}

export function parseYouTubeVideoId(url: string | null | undefined): string | null {
  const value = (url || "").trim();
  if (!value) return null;

  const patterns = [
    /(?:youtube\.com\/(?:watch\?(?:[^#]*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/i,
    /^([A-Za-z0-9_-]{11})$/,
  ];

  for (const pattern of patterns) {
    const match = value.match(pattern);
    if (match?.[1]) return match[1];
  }

  return null;
}

export function youtubeEmbedSrc(url: string | null | undefined): string | null {
  const id = parseYouTubeVideoId(url);
  if (!id) return null;
  const params = new URLSearchParams({
    autoplay: "1",
    mute: "1",
    playsinline: "1",
    rel: "0",
    modestbranding: "1",
  });
  return `https://www.youtube.com/embed/${id}?${params.toString()}`;
}

export function aboutToPayload(about: AboutSettings): AboutPayload {
  return {
    hero_title: about.hero_title || "",
    hero_subtitle: about.hero_subtitle || "",
    hero_image: about.hero_image,
    hero_media_type: about.hero_media_type === "video" ? "video" : "image",
    hero_video_url: about.hero_video_url || null,
    about_block: {
      title: about.about_block?.title || "",
      badge: about.about_block?.badge || "",
      image: about.about_block?.image || null,
      paragraphs: about.about_block?.paragraphs?.length
        ? [...about.about_block.paragraphs]
        : [""],
    },
    love_block: {
      title: about.love_block?.title || "",
      image: about.love_block?.image || null,
      paragraphs: about.love_block?.paragraphs?.length
        ? [...about.love_block.paragraphs]
        : [""],
    },
    mission: {
      title: about.mission?.title || "",
      text: about.mission?.text || "",
      image: about.mission?.image || null,
    },
    why: {
      title: about.why?.title || "",
      center_text: about.why?.center_text || "",
      left_image: about.why?.left_image || null,
      right_image: about.why?.right_image || null,
      items: about.why?.items?.length
        ? about.why.items.map((i) => ({ title: i.title, text: i.text }))
        : [{ title: "", text: "" }],
    },
    steps: {
      title: about.steps?.title || "",
      footer: about.steps?.footer || "",
      cta: about.steps?.cta || "",
      items: about.steps?.items?.length
        ? about.steps.items.map((i) => ({
            step: i.step,
            title: i.title,
            text: i.text,
          }))
        : [{ step: "01", title: "", text: "" }],
    },
    memory: {
      title: about.memory?.title || "",
      image: about.memory?.image || null,
      cta: about.memory?.cta || "",
      paragraphs: about.memory?.paragraphs?.length
        ? [...about.memory.paragraphs]
        : [""],
    },
    reviews: {
      title: about.reviews?.title || "",
      items: about.reviews?.items?.length
        ? about.reviews.items.map((i) => ({ name: i.name, text: i.text }))
        : [{ name: "", text: "" }],
    },
    top_cruises_title: about.top_cruises_title || "",
    gallery: {
      title: about.gallery?.title || "",
      images: about.gallery?.images?.length ? [...about.gallery.images] : [""],
    },
  };
}

export async function uploadAboutImages(files: File[]) {
  return uploadTourImages(files, "about");
}

export async function fetchPublicAbout() {
  const res = await fetch(`${getApiBaseUrl()}/about`, {
    headers: { Accept: "application/json" },
    cache: "no-store",
  });
  if (!res.ok) throw new Error("Failed to load about page");
  return (await res.json()) as { about: AboutSettings };
}

export async function getAdminAbout() {
  return adminFetch<{ about: AboutSettings }>("/admin/about");
}

export async function updateAbout(payload: AboutPayload) {
  return adminFetch<{ message: string; about: AboutSettings }>("/admin/about", {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}
