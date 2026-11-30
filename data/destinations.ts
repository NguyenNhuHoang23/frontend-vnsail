import { allCruiseTours, type CruiseTour } from "@/data/cruises";
import { destinations as homeDestinations, filterDestinations } from "@/data/home";

export type DestinationDetail = {
  slug: string;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  highlights: string[];
  seed: number;
  prompt: string;
  count: number;
  bayMatch: string[];
};

export function destinationSlug(name: string) {
  return name
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

const extras: Record<
  string,
  { tagline: string; description: string; highlights: string[]; bayMatch: string[] }
> = {
  "ha-long-bay": {
    tagline: "Popular bay",
    description:
      "Ha Long Bay, a UNESCO World Heritage Site, is famous for its emerald waters and over 1,600 limestone islands. A cruise here offers kayaking, cave exploring, and local cuisine — a perfect blend of adventure and relaxation.",
    highlights: [
      "UNESCO World Heritage landscape",
      "Surprise Cave & Titov Island highlights",
      "Wide choice of overnight luxury cruises",
      "Easy pickup from Hanoi / Ninh Binh / Halong",
    ],
    bayMatch: ["ha long bay", "halong bay"],
  },
  "lan-ha-bay": {
    tagline: "More activities outdoor",
    description:
      "Lan Ha Bay is a quieter neighbor of Ha Long Bay, known for crystal lagoons, Viet Hai Village, kayaking caves, and modern luxury vessels with spa, pool, and balcony cabins.",
    highlights: [
      "Fewer crowds than main Ha Long routes",
      "Viet Hai Village cycling & beach time",
      "Bright & Dark Cave kayaking",
      "Newer luxury cruise fleet options",
    ],
    bayMatch: ["lan ha bay", "lanha bay"],
  },
  "bai-tu-long-bay": {
    tagline: "Less touristy",
    description:
      "Bai Tu Long Bay offers peaceful limestone scenery and authentic overnight junk experiences — ideal if you want fewer boats and a more intimate bay atmosphere.",
    highlights: [
      "Quieter, less touristy waters",
      "Scenic limestone karsts & calm routes",
      "Boutique junk & luxury overnight options",
      "Great for couples and privacy seekers",
    ],
    bayMatch: ["bai tu long bay", "baitulong bay"],
  },
  "halong-bay": {
    tagline: "Popular bay",
    description:
      "Halong Bay showcases Vietnam’s iconic Gulf of Tonkin scenery with emerald water, towering karsts, and curated day or overnight cruise itineraries.",
    highlights: [
      "Iconic limestone islands",
      "Day tours and overnight cruises",
      "Cave visits and kayaking",
      "Flexible pickup points",
    ],
    bayMatch: ["ha long bay", "halong bay"],
  },
  "ho-chi-minh-city": {
    tagline: "City gateway",
    description:
      "Ho Chi Minh City is Vietnam’s energetic southern hub — a starting point for Mekong trips and multi-city packages that can connect north to Ha Long Bay cruises.",
    highlights: [
      "Vibrant city culture & food",
      "Gateway for south Vietnam tours",
      "Easy flight connections to Hanoi/Ha Long",
      "Combine city + cruise packages",
    ],
    bayMatch: [],
  },
  "mekong-river": {
    tagline: "Delta adventure",
    description:
      "The Mekong River delta offers floating markets, riverside villages, and boat journeys that pair beautifully with longer Vietnam itineraries including northern bay cruises.",
    highlights: [
      "Floating markets & local life",
      "Boat trips through canals",
      "Fresh tropical fruits & cuisine",
      "Great add-on before/after bay cruises",
    ],
    bayMatch: [],
  },
  "phu-quoc": {
    tagline: "Island escape",
    description:
      "Phu Quoc is Vietnam’s tropical island paradise with turquoise beaches, snorkelling, and resort stays — perfect to combine with a Ha Long cruise on a longer holiday.",
    highlights: [
      "White-sand beaches",
      "Snorkelling & island hopping",
      "Resort and nightlife options",
      "Ideal multi-destination packages",
    ],
    bayMatch: [],
  },
  "danang": {
    tagline: "Central coast",
    description:
      "Da Nang blends beach city energy with nearby heritage sites like Hoi An and Hue — a strong central Vietnam stop before or after a northern cruise.",
    highlights: [
      "My Khe beach & Dragon Bridge",
      "Near Hoi An Ancient Town",
      "Great food and nightlife",
      "Convenient domestic flights",
    ],
    bayMatch: [],
  },
  "nha-trang": {
    tagline: "Coastal city",
    description:
      "Nha Trang is a lively coastal city known for bay islands, diving, and beach resorts — another popular stop when building a Vietnam package route.",
    highlights: [
      "Island hopping in the bay",
      "Diving and water sports",
      "Beachfront resorts",
      "Easy combine with north/south trips",
    ],
    bayMatch: [],
  },
};

function normalizeKey(name: string) {
  return destinationSlug(name);
}

const bySlug = new Map<string, DestinationDetail>();

function upsert(input: {
  name: string;
  seed: number;
  prompt: string;
  count?: number;
}) {
  const slug = normalizeKey(input.name);
  const meta = extras[slug] ?? {
    tagline: "Vietnam destination",
    description: `Discover ${input.name} with VNSAILS — curated routes, local experts, and flexible cruise or package options across Vietnam.`,
    highlights: [
      "Local expert recommendations",
      "Flexible pickup options",
      "Day and overnight experiences",
      "Transparent pricing",
    ],
    bayMatch: [input.name.toLowerCase()],
  };

  const existing = bySlug.get(slug);
  if (existing) {
    bySlug.set(slug, {
      ...existing,
      count: Math.max(existing.count, input.count ?? existing.count),
      seed: existing.seed || input.seed,
      prompt: existing.prompt || input.prompt,
    });
    return;
  }

  bySlug.set(slug, {
    slug,
    name: input.name.replace(/\bBay\b/i, "Bay").replace(/\bbay\b/, "Bay"),
    shortName: input.name,
    tagline: meta.tagline,
    description: meta.description,
    highlights: meta.highlights,
    seed: input.seed,
    prompt: input.prompt,
    count: input.count ?? 0,
    bayMatch: meta.bayMatch,
  });
}

homeDestinations.forEach((d) =>
  upsert({ name: d.name, seed: d.seed, prompt: d.prompt, count: d.count }),
);
filterDestinations.forEach((d) =>
  upsert({ name: d.name, seed: d.seed, prompt: d.prompt, count: 0 }),
);

// Fix display names for main bays
const rename: Record<string, string> = {
  "halong-bay": "Ha Long Bay",
  "ha-long-bay": "Ha Long Bay",
  "lan-ha-bay": "Lan Ha Bay",
  "bai-tu-long-bay": "Bai Tu Long Bay",
};
for (const [slug, name] of Object.entries(rename)) {
  const item = bySlug.get(slug);
  if (item) bySlug.set(slug, { ...item, name });
}

// Merge halong-bay into ha-long-bay if both exist
if (bySlug.has("halong-bay") && bySlug.has("ha-long-bay")) {
  const a = bySlug.get("ha-long-bay")!;
  const b = bySlug.get("halong-bay")!;
  bySlug.set("ha-long-bay", {
    ...a,
    count: Math.max(a.count, b.count),
    bayMatch: Array.from(new Set([...a.bayMatch, ...b.bayMatch])),
  });
  bySlug.delete("halong-bay");
}

export const destinationDetails: DestinationDetail[] = Array.from(bySlug.values()).sort((a, b) =>
  a.name.localeCompare(b.name),
);

export function getDestinationBySlug(slug: string) {
  if (slug === "halong-bay") return bySlug.get("ha-long-bay") ?? null;
  return bySlug.get(slug) ?? null;
}

export function getDestinationCruises(slug: string): CruiseTour[] {
  const dest = getDestinationBySlug(slug);
  if (!dest) return [];
  if (!dest.bayMatch.length) return [];
  return allCruiseTours.filter((c) => {
    const bay = c.bay.toLowerCase();
    return dest.bayMatch.some((m) => bay.includes(m));
  });
}

export function destinationHref(name: string) {
  const slug = destinationSlug(name);
  if (slug === "halong-bay") return "/destinations/ha-long-bay";
  return `/destinations/${slug}`;
}
