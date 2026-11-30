import { allCruiseTours, type CruiseTour } from "@/data/cruises";

export type RoomOption = {
  id: string;
  name: string;
  pax: number;
  size: string;
  feature: string;
  price: number;
};

export type ItineraryDay = {
  title: string;
  items: string[];
};

export type CruiseDetail = CruiseTour & {
  slug: string;
  cabins: number;
  reviews: number;
  overview: string;
  highlights: string[];
  included: string[];
  excluded: string[];
  facilities: string[];
  itinerary2d1n: ItineraryDay[];
  itinerary3d2n: ItineraryDay[];
  rooms: RoomOption[];
  faqs: { q: string; a: string }[];
};

export function cruiseSlug(name: string) {
  return name
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

const itinerary2d1n: ItineraryDay[] = [
  {
    title: "DAY 1: HANOI - HA LONG BAY",
    items: [
      "07:45-08:30 | Our bus will pick you up from your hotel in Hanoi Old Quarters to Ha Long Bay. (We also pick-up from Ninh Binh or Ha Long City upon request).",
      "11:45 – 12:00 | Boarding our boat at Tuan Chau Port – enjoy welcome drink, receive cruise briefing and safety instructions.",
      "13:15 – 14:00 | After the welcome aboard, be served with lunch while cruising towards the bay.",
      "14:00 – 16:00 | Cruise through Halong Bay, passing the most beautiful and quiet areas including Incense Burner, Kissing Rocks,…",
      "16:00 | Visit Surprise Cave or Me Cung Cave, two of Ha Long Bay’s most renowned and breathtaking natural wonders.",
      "17:30 | Depart and sail for about 30 minutes to anchor overnight.",
      "18:30 – 19:00 | Attend the Fruit and Vegetable Carving Lesson led by our Head Chef.",
      "19:30 | Dinner is served.",
      "20:30 | Evening activities. Board games are available. Try squid fishing with help from the crew.",
      "22:30 | End of Program for Day 1.",
    ],
  },
  {
    title: "DAY 2: HA LONG BAY - HANOI",
    items: [
      "06:00 | Continental breakfast: Coffee, tea and breakfast pastries served in the restaurant.",
      "06:30 | Enjoy Tai Chi lesson on the sundeck (lasting for about 30 minutes).",
      "07:45 – 09:00 | Visiting Titov island for swimming or climb up to the top & enjoy Halong bay panorama view.",
      "09:00 | Upon returning to the boat, guests will have 30 minutes to freshen up and finish packing.",
      "09:30 | Enjoy a Brunch in the restaurant. Bills are settled after Brunch.",
      "11:00 | Arrive at Tuan Chau port, relax inside the pier building while waiting for return transportation.",
      "15:00 – 15:30 | After the cruise tour, our bus will drop you off at your hotel in Hanoi Old Quarters.",
    ],
  },
];

const itinerary3d2n: ItineraryDay[] = [
  itinerary2d1n[0],
  {
    title: "DAY 2: DISCOVER THE BAY",
    items: [
      "06:30 | Tai Chi on the sundeck followed by light breakfast.",
      "08:00 | Kayaking or bamboo boat through quiet lagoons and floating villages.",
      "11:30 | Return to the cruise for lunch and free time on sundeck.",
      "15:00 | Swim / beach time or optional spa services onboard.",
      "19:00 | Sunset dinner and evening entertainment.",
    ],
  },
  {
    title: "DAY 3: RETURN TO HANOI",
    items: [
      "06:00 | Early breakfast and check-out from cabins.",
      "08:00 | Light sightseeing near the pier area.",
      "10:30 | Disembark and transfer back to Hanoi.",
      "14:30 – 15:30 | Drop-off at your hotel in Hanoi Old Quarters.",
    ],
  },
];

const sharedFaqs = [
  {
    q: "What should I bring for the cruise?",
    a: "Bring light clothing, sunscreen, a swimsuit, comfortable shoes, insect repellent, and any personal medication. Formal wear is not required.",
  },
  {
    q: "How does the pickup and drop-off work?",
    a: "We offer complimentary hotel pickup and drop-off in Hanoi Old Quarter. Pickup from Ninh Binh or Ha Long City is available upon request.",
  },
  {
    q: "Do they cater to special dietary requirements?",
    a: "Yes. Please inform us in advance about vegetarian, vegan, gluten-free, or other dietary needs so the cruise kitchen can prepare accordingly.",
  },
  {
    q: "What is the cancellation and refund policy?",
    a: "Free cancellation is available up to 7 days before departure. Cancellations within 7 days may incur fees depending on the cruise policy.",
  },
  {
    q: "What is the child policy?",
    a: "Children under 5 are usually free when sharing with parents (no extra bed). Ages 5–11 receive discounted rates. Please confirm when booking.",
  },
  {
    q: "Is travel insurance included?",
    a: "Basic onboard insurance is included. We recommend purchasing personal travel insurance for medical and trip cancellation coverage.",
  },
];

function buildDetail(tour: CruiseTour): CruiseDetail {
  const base = tour.price ?? 175;
  return {
    ...tour,
    slug: cruiseSlug(tour.name),
    cabins: 18 + (tour.seed % 12),
    reviews: 400 + ((tour.seed * 7) % 1200),
    overview: `${tour.name} redefines luxury in ${tour.bay} by merging comfort with authentic Vietnam coastal scenery. Spacious suites, attentive service, and curated activities create an unforgettable overnight experience on emerald waters.`,
    highlights: [
      "Complimentary hotel pickup and drop-off in Hanoi's Old Quarter.",
      `Explore highlights of ${tour.bay}, including swimming and kayaking.`,
      "Visit renowned caves and limestone landmarks with a local guide.",
      "Enjoy Vietnamese and international cuisine onboard with sundeck views.",
    ],
    included: [
      "Welcome Drink",
      "Cruise Itinerary and Program | Kayaking or Sampan Boat",
      "Entrance and Sightseeing Fees for mentioned visits",
      "In-house English-speaking Tour Guide",
      "Luxurious Cabins and Suites with A/C",
      "Vietnamese and International Lunch and Dinner",
      "Continental breakfast",
      "Insurance, Taxes and Service Charges",
    ],
    excluded: [
      "Beverages, Tips and Personal Expenses",
      "All other services not clearly mentioned above",
    ],
    facilities: [
      "Free Wi-Fi",
      "Restaurant - Cuisine",
      "Accommodation",
      "Activity",
      "Bus transfer",
      "Food",
      ...tour.amenities,
    ].filter((v, i, arr) => arr.indexOf(v) === i),
    itinerary2d1n,
    itinerary3d2n,
    rooms: [
      {
        id: "single",
        name: "Single Room",
        pax: 1,
        size: "15 m2",
        feature: "Balcony",
        price: Math.round(base * 1.5),
      },
      {
        id: "deluxe-twin",
        name: "Deluxe Twin",
        pax: 2,
        size: "15 m2",
        feature: "Balcony",
        price: base,
      },
      {
        id: "deluxe-double",
        name: "Deluxe Double",
        pax: 2,
        size: "15 m2",
        feature: "Balcony",
        price: base,
      },
      {
        id: "family-triple",
        name: "Family Triple",
        pax: 3,
        size: "22 m2",
        feature: "Balcony",
        price: Math.round(base * 0.95),
      },
      {
        id: "family-quad",
        name: "Family Suite",
        pax: 4,
        size: "28 m2",
        feature: "Balcony",
        price: Math.round(base * 0.9),
      },
    ],
    faqs: sharedFaqs,
  };
}

export const cruiseDetails: CruiseDetail[] = allCruiseTours.map(buildDetail);

export function getCruiseBySlug(slug: string) {
  return cruiseDetails.find((c) => c.slug === slug || c.id === slug) ?? null;
}

export function getRelatedCruises(slug: string, limit = 4) {
  const current = getCruiseBySlug(slug);
  if (!current) return cruiseDetails.slice(0, limit);
  return cruiseDetails
    .filter((c) => c.slug !== current.slug)
    .sort((a, b) => {
      const aSame = a.bay === current.bay ? 1 : 0;
      const bSame = b.bay === current.bay ? 1 : 0;
      return bSame - aSame;
    })
    .slice(0, limit);
}
