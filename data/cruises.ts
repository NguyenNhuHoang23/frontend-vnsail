import {
  baitulongCruises,
  bestSellers,
  halongCruises,
  lanhaCruises,
  type Cruise,
} from "@/data/home";

export type CruiseTour = Cruise & {
  duration: "Day tour" | "Overnight Tour";
  amenities: string[];
  seaRoute: string;
  category: "best-seller" | "package" | "regular";
  types: string[];
  activities: string[];
  rating: number;
};

const DESTINATIONS = ["Bai Tu Long Bay", "Ha Long Bay", "Lan Ha Bay"] as const;
const DURATIONS = ["Day tour", "Overnight Tour"] as const;
const CRUISE_TYPES = [
  "All",
  "Family",
  "Friends",
  "Honey couple",
  "Party cruise",
  "Private cruise",
] as const;
const ACTIVITIES = [
  "Bamboo boat",
  "BBQ on beach",
  "Bicycle tour",
  "Cave dining",
  "Cooking Class",
  "Fish massage",
] as const;
const FACILITIES = [
  "Art gallery",
  "Balcony",
  "Bar",
  "Cigar and Poker room",
  "Cigar and wine lounge",
  "Floating pool",
  "Jacuzzi",
  "Pool",
  "Spa",
] as const;

export const PRICE_MIN = 50;
export const PRICE_MAX = 400;

export const cruiseFilterMeta = {
  destinations: DESTINATIONS,
  durations: DURATIONS,
  cruiseTypes: CRUISE_TYPES,
  activities: ACTIVITIES,
  facilities: FACILITIES,
  rankings: [5, 4, 3, 2, 1] as const,
  priceMin: PRICE_MIN,
  priceMax: PRICE_MAX,
} as const;

/** Map hero / free-text destination labels onto catalog bay names. */
export function normalizeCruiseDestination(name: string): (typeof DESTINATIONS)[number] | null {
  const n = name.trim().toLowerCase().replace(/\s+/g, " ");
  if (!n || n === "choose a destination") return null;
  if (n.includes("halong") || n.includes("ha long")) return "Ha Long Bay";
  if (n.includes("lan ha")) return "Lan Ha Bay";
  if (n.includes("bai tu long") || n.includes("baitulong")) return "Bai Tu Long Bay";
  return null;
}

/** Map hero duration options onto catalog duration values. */
export function normalizeCruiseDuration(
  value: string,
): (typeof DURATIONS)[number] | null {
  const v = value.trim();
  if (!v || v === "Option") return null;
  if (v === "Day tour" || v === "Day Cruise" || v === "Dinner Cruise") return "Day tour";
  if (
    v === "Overnight Tour" ||
    v === "Overnight Cruise" ||
    v === "2D1N" ||
    v === "3D2N"
  ) {
    return "Overnight Tour";
  }
  return null;
}

export type CruiseToursInitialFilters = {
  destinations?: string[];
  durations?: string[];
  types?: string[];
  q?: string;
  category?: "all" | "best-seller" | "package";
};

export function parseCruiseToursSearchParams(
  params: Record<string, string | string[] | undefined>,
): CruiseToursInitialFilters {
  const get = (key: string) => {
    const v = params[key];
    return Array.isArray(v) ? v[0] : v;
  };

  const destinations = (get("destination") ?? "")
    .split(",")
    .map((d) => normalizeCruiseDestination(d))
    .filter((d): d is (typeof DESTINATIONS)[number] => Boolean(d));

  const durations = (get("duration") ?? "")
    .split(",")
    .map((d) => normalizeCruiseDuration(d))
    .filter((d): d is (typeof DURATIONS)[number] => Boolean(d));

  const typeRaw = (get("type") ?? "")
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);
  const types = typeRaw.filter((t) =>
    (CRUISE_TYPES as readonly string[]).includes(t),
  );

  const categoryRaw = get("category");
  const category =
    categoryRaw === "package" || categoryRaw === "best-seller" ? categoryRaw : "all";

  const q = (get("q") ?? "").trim();

  return {
    destinations: [...new Set(destinations)],
    durations: [...new Set(durations)],
    types: types.length ? [...new Set(types)] : undefined,
    q: q || undefined,
    category,
  };
}

function ratingFromSeed(seed: number) {
  return Math.min(5, Math.max(3, 3 + (seed % 3)));
}

function enrich(
  cruise: Cruise,
  extras: Partial<Omit<CruiseTour, keyof Cruise>> &
    Pick<CruiseTour, "duration" | "amenities" | "seaRoute">,
): CruiseTour {
  return {
    ...cruise,
    category: extras.category ?? "regular",
    types: extras.types ?? ["Family", "Friends"],
    activities: extras.activities ?? ["Bamboo boat", "Cave dining"],
    duration: extras.duration,
    amenities: extras.amenities,
    seaRoute: extras.seaRoute,
    rating: extras.rating ?? ratingFromSeed(cruise.seed),
  };
}

const byId = new Map<string, CruiseTour>();

function add(tour: CruiseTour) {
  if (!byId.has(tour.id)) byId.set(tour.id, tour);
}

bestSellers.forEach((c) => {
  add(
    enrich(c, {
      duration: "Overnight Tour",
      amenities: ["Balcony", "Bar", "Spa"],
      seaRoute: `Hanoi → ${c.bay} → Hanoi`,
      category: "best-seller",
      types: ["Family", "Friends", "Honey couple"],
      activities: ["Bamboo boat", "Cave dining", "Cooking Class"],
    }),
  );
});

halongCruises.forEach((c) => {
  add(
    enrich(c, {
      duration: "Overnight Tour",
      amenities: ["Balcony", "Jacuzzi", "Spa"],
      seaRoute: "Hanoi → Ha Long Bay → Hanoi",
      category: c.id.includes("athena") ? "best-seller" : "regular",
      types: ["Family", "Private cruise"],
      activities: ["Cave dining", "BBQ on beach", "Bamboo boat"],
    }),
  );
});

lanhaCruises.forEach((c) => {
  add(
    enrich(c, {
      duration: c.id === "catba" ? "Day tour" : "Overnight Tour",
      amenities: c.id === "catba" ? ["Jacuzzi", "Pool"] : ["Balcony", "Jacuzzi", "Pool", "Spa"],
      seaRoute: "Hanoi → Lan Ha Bay → Hanoi",
      category: "regular",
      types: ["Friends", "Party cruise"],
      activities: ["Bamboo boat", "BBQ on beach", "Bicycle tour"],
    }),
  );
});

baitulongCruises.forEach((c) => {
  add(
    enrich(c, {
      duration: "Overnight Tour",
      amenities: ["Balcony", "Jacuzzi"],
      seaRoute: "Hanoi → Bai Tu Long Bay → Hanoi",
      category: "regular",
      types: ["Honey couple", "Private cruise"],
      activities: ["Cave dining", "Fish massage"],
    }),
  );
});

// Extra day tours + package-style entries for richer catalog
[
  enrich(
    {
      id: "day-halong-express",
      name: "Ha Long Bay Day Cruise Express",
      bay: "Ha Long Bay",
      pickup: "Hanoi, Halong City",
      price: 89,
      seed: 501,
      prompt: "day cruise Ha Long Bay Vietnam limestone islands turquoise water",
    },
    {
      duration: "Day tour",
      amenities: ["Bar", "Balcony"],
      seaRoute: "Hanoi → Ha Long Bay → Hanoi",
      category: "package",
      types: ["Family", "Friends"],
      activities: ["Bamboo boat", "Cave dining"],
    },
  ),
  enrich(
    {
      id: "lanha-day-adventure",
      name: "Lan Ha Bay Day Adventure",
      bay: "Lan Ha Bay",
      pickup: "Hanoi, Ninh Binh, Halong City",
      price: 99,
      seed: 502,
      prompt: "day adventure Lan Ha Bay kayaking Vietnam emerald sea",
    },
    {
      duration: "Day tour",
      amenities: ["Bar"],
      seaRoute: "Hanoi → Lan Ha Bay → Hanoi",
      category: "package",
      types: ["Friends", "Party cruise"],
      activities: ["BBQ on beach", "Bicycle tour", "Fish massage"],
    },
  ),
  enrich(
    {
      id: "baitulong-day",
      name: "Bai Tu Long Quiet Day Tour",
      bay: "Bai Tu Long Bay",
      pickup: "Hanoi, Halong City",
      price: 110,
      seed: 503,
      prompt: "quiet day tour Bai Tu Long Bay Vietnam peaceful limestone",
    },
    {
      duration: "Day tour",
      amenities: ["Balcony"],
      seaRoute: "Hanoi → Bai Tu Long Bay → Hanoi",
      category: "package",
      types: ["Family", "Honey couple"],
      activities: ["Bamboo boat", "Cooking Class"],
    },
  ),
].forEach(add);

export const allCruiseTours: CruiseTour[] = Array.from(byId.values());
