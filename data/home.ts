import { aiImage } from "@/lib/pollinations";

export type Cruise = {
  id: string;
  name: string;
  bay: string;
  pickup: string;
  price: number | null;
  seed: number;
  prompt: string;
};

export const destinations = [
  {
    name: "Bai Tu Long Bay",
    count: 9,
    seed: 11,
    prompt:
      "luxury white cruise ship sailing Bai Tu Long Bay Vietnam limestone karsts morning mist",
  },
  {
    name: "Ha Long Bay",
    count: 35,
    seed: 22,
    prompt:
      "aerial view Ha Long Bay Vietnam emerald turquoise water limestone islands cruise ships",
  },
  {
    name: "Lan Ha Bay",
    count: 44,
    seed: 33,
    prompt:
      "traditional wooden junk boat Lan Ha Bay Vietnam calm emerald sea sunset golden light",
  },
] as const;

export const cruiseTypes = [
  {
    name: "Family",
    seed: 41,
    prompt: "happy family looking through cruise cabin porthole ocean view Vietnam",
  },
  {
    name: "Friends",
    seed: 42,
    prompt: "friends toasting wine glasses on luxury cruise deck sunset sea",
  },
  {
    name: "Honey couple",
    seed: 43,
    prompt: "romantic couple holding hands on tropical beach Vietnam turquoise water",
  },
  {
    name: "Party cruise",
    seed: 44,
    prompt: "young people celebrating party drinks nightlife luxury yacht deck",
  },
  {
    name: "Private cruise",
    seed: 45,
    prompt: "elegant woman smiling looking at ocean from private luxury cruise balcony",
  },
] as const;

export const filterDestinations = [
  {
    name: "Halong bay",
    seed: 51,
    prompt: "aerial Ha Long Bay Vietnam emerald water limestone karsts cruise ships",
  },
  {
    name: "Lan Ha bay",
    seed: 52,
    prompt: "Lan Ha Bay Vietnam wooden junk boat calm turquoise sea sunset",
  },
  {
    name: "Ho Chi Minh City",
    seed: 53,
    prompt: "Ho Chi Minh City skyline Saigon River night lights Vietnam travel",
  },
  {
    name: "Mekong River",
    seed: 54,
    prompt: "Mekong River delta Vietnam wooden boat floating market tropical",
  },
  {
    name: "Phu Quoc",
    seed: 55,
    prompt: "Phu Quoc island Vietnam tropical beach turquoise water palm trees",
  },
  {
    name: "Danang",
    seed: 56,
    prompt: "Da Nang Vietnam beach Dragon Bridge coastline modern city travel",
  },
  {
    name: "Nha Trang",
    seed: 57,
    prompt: "Nha Trang Vietnam bay beach coastal city turquoise sea islands",
  },
] as const;

export const itineraryOptions = [
  "All",
  "Day Cruise",
  "Dinner Cruise",
  "Overnight Cruise",
] as const;

export const bestSellers: Cruise[] = [
  {
    id: "rita",
    name: "Rita Cruise Tour",
    bay: "Lan Ha Bay",
    pickup: "Hanoi, Ninh Binh, Halong",
    price: 155,
    seed: 101,
    prompt: "Rita luxury cruise ship Lan Ha Bay Vietnam overnight tour sunset",
  },
  {
    id: "capella",
    name: "Capella Cruise Tour",
    bay: "Lan Ha Bay",
    pickup: "Hanoi, Ninh Binh, Halong City",
    price: 225,
    seed: 102,
    prompt: "Capella modern white luxury cruise Ha Long Bay Vietnam evening lights",
  },
  {
    id: "heritage",
    name: "Heritage Cruise Binh Chuan",
    bay: "Lan Ha Bay",
    pickup: "Hanoi, Ninh Binh, Halong City",
    price: 216,
    seed: 103,
    prompt: "Heritage luxury cruise ship Vietnam bay limestone cliffs golden hour",
  },
  {
    id: "nostalgia",
    name: "Nostalgia Cruise Tour",
    bay: "Lan Ha Bay",
    pickup: "Hanoi, Ninh Binh, Halong City",
    price: 194,
    seed: 104,
    prompt: "elegant wooden nostalgia cruise junk boat Ha Long Bay Vietnam",
  },
  {
    id: "peony",
    name: "Peony Cruise",
    bay: "Lan Ha Bay",
    pickup: "Hanoi, Ninh Binh, Halong",
    price: 166,
    seed: 105,
    prompt: "Peony white cruise ship sailing emerald bay Vietnam tropical islands",
  },
  {
    id: "moncheri",
    name: "Mon Cheri Cruise Tour",
    bay: "Lan Ha Bay",
    pickup: "Hanoi, Ninh Binh, Halong City",
    price: 181,
    seed: 106,
    prompt: "Mon Cheri boutique cruise ship Lan Ha Bay Vietnam luxury deck pool",
  },
  {
    id: "paradise",
    name: "Paradise Elegance Cruise",
    bay: "Ha Long Bay",
    pickup: "Hanoi, Ninh Binh, Halong",
    price: 182,
    seed: 107,
    prompt: "Paradise Elegance 5 star cruise Ha Long Bay Vietnam night lights",
  },
  {
    id: "indochina",
    name: "Indochina Sails Cruise Tour",
    bay: "Ha Long Bay",
    pickup: "Hanoi, Ninh Binh, Halong City",
    price: 175,
    seed: 108,
    prompt: "Indochina Sails traditional junk cruise Ha Long Bay Vietnam",
  },
];

export const halongCruises: Cruise[] = bestSellers.filter((c) =>
  c.bay.includes("Ha Long"),
).concat([
  {
    id: "athena-royal",
    name: "Athena Royal Cruise Tour",
    bay: "Ha Long Bay",
    pickup: "Hanoi, Ninh Binh, Halong City",
    price: 173,
    seed: 201,
    prompt: "Athena Royal cruise ship Ha Long Bay Vietnam luxury overnight",
  },
  {
    id: "athena-luxury",
    name: "Athena Luxury Cruise Tour",
    bay: "Ha Long Bay",
    pickup: "Hanoi, Ninh Binh, Halong City",
    price: 167,
    seed: 202,
    prompt: "Athena Luxury cruise Ha Long Bay Vietnam spa pool deck view",
  },
  {
    id: "alisa",
    name: "Alisa Premier Cruise Tour",
    bay: "Ha Long Bay",
    pickup: "Hanoi, Ninh Binh, Halong City",
    price: 166,
    seed: 203,
    prompt: "Alisa Premier cruise Ha Long Bay Vietnam limestone karst morning",
  },
]);

export const lanhaCruises: Cruise[] = [
  {
    id: "indochina-lanha",
    name: "Indochina Cruise Tour",
    bay: "Lan Ha Bay",
    pickup: "Hanoi, Ninh Binh, Halong City",
    price: 169,
    seed: 301,
    prompt: "Indochina cruise Lan Ha Bay Vietnam kayaking limestone islands",
  },
  {
    id: "catba",
    name: "The CatBa Catamaran Cruise Tour",
    bay: "Lan Ha Bay",
    pickup: "Hanoi, Ninh Binh, Halong City",
    price: null,
    seed: 302,
    prompt: "Cat Ba catamaran sailing Lan Ha Bay Vietnam clear blue water",
  },
  {
    id: "rita-2",
    name: "Rita Cruise Tour",
    bay: "Lan Ha Bay",
    pickup: "Hanoi, Ninh Binh, Halong",
    price: 155,
    seed: 303,
    prompt: "Rita cruise Lan Ha Bay Vietnam overnight luxury cabin balcony",
  },
  {
    id: "seastar",
    name: "Sea Star Cruise Tour",
    bay: "Ha Long Bay, Lan Ha Bay",
    pickup: "Hanoi, Ninh Binh, Halong City",
    price: 220,
    seed: 304,
    prompt: "Sea Star luxury cruise Lan Ha Bay Vietnam sunset dinner deck",
  },
];

export const baitulongCruises: Cruise[] = [
  {
    id: "signature-royal",
    name: "Signature Royal Cruise Tour",
    bay: "Bai Tu Long Bay",
    pickup: "Hanoi, Ninh Binh, Halong City",
    price: 156,
    seed: 401,
    prompt: "Signature Royal cruise Bai Tu Long Bay Vietnam quiet limestone islands",
  },
  {
    id: "signature-halong",
    name: "Signature Ha Long Cruise Tour",
    bay: "Bai Tu Long Bay",
    pickup: "Hanoi, Ninh Binh, Halong City",
    price: 149,
    seed: 402,
    prompt: "Signature Ha Long cruise Bai Tu Long Bay Vietnam peaceful waters",
  },
  {
    id: "lamour",
    name: "Lamour Junk Cruise Tour",
    bay: "Bai Tu Long Bay",
    pickup: "Hanoi, Ninh Binh, Halong City",
    price: 333,
    seed: 403,
    prompt: "Lamour romantic junk cruise Bai Tu Long Bay Vietnam candlelight dinner",
  },
  {
    id: "dragon",
    name: "Dragon’s Pearl Junk Cruise Tour",
    bay: "Bai Tu Long Bay",
    pickup: "Hanoi, Ninh Binh, Halong City",
    price: 180,
    seed: 404,
    prompt: "Dragon Pearl traditional junk Bai Tu Long Bay Vietnam emerald sea",
  },
];

export const packages = [
  {
    title: "Hanoi – Ha Long – Ninh Binh",
    seed: 501,
    prompt: "Vietnam travel package Ha Long Bay cruise Ninh Binh rice fields Hanoi temple",
  },
  {
    title: "Cat Ba Adventure Escape",
    seed: 502,
    prompt: "Cat Ba island adventure kayaking hiking Lan Ha Bay Vietnam",
  },
  {
    title: "Luxury Overnight Retreat",
    seed: 503,
    prompt: "luxury overnight cruise suite balcony Ha Long Bay Vietnam champagne",
  },
];

export const specialists = [
  {
    name: "Ms. Sunny",
    role: "Sale",
    seed: 601,
    quote:
      "Welcome to Vietnam! We always greet you with the most wonderful experiences at Ha Long Bay and many other impressive destinations.",
  },
  {
    name: "Trinh Teng",
    role: "Tour Booker",
    seed: 602,
    quote:
      "Tell me your travel style and dates — I’ll match you with the right cruise route, cabin, and pickup from Hanoi or Halong.",
  },
  {
    name: "Draco Vu",
    role: "Tour Booker",
    seed: 603,
    quote:
      "From family trips to honeymoon cruises, I help you book confidently with clear itineraries and the best seasonal tips.",
  },
  {
    name: "Suni Duong",
    role: "Tour Booker",
    seed: 604,
    quote:
      "Looking for Lan Ha Bay or Bai Tu Long? I’ll guide you through options that fit your budget and preferred pace.",
  },
];

export const customerReviews = [
  {
    name: "Alex M",
    date: "2025-02-07",
    rating: 5,
    text: "A nice getaway for a few days. The food was great at each meal and abundant. The trip manager and all the staff were very friendly and made our trip enjoyable. If you want to explore the Ha Long Bay area, check them out!",
    seed: 801,
    prompt: "couple romantic dinner on luxury cruise deck Ha Long Bay Vietnam candlelight evening",
  },
  {
    name: "William",
    date: "2025-01-22",
    rating: 5,
    text: "The staff and service were amazing! The activities both days were also very fun. We would definitely recommend. The views from the balcony were stunning throughout the cruise.",
    seed: 802,
    prompt: "cruise cabin balcony view limestone karsts Ha Long Bay Vietnam turquoise water morning",
  },
  {
    name: "Tan Jiang",
    date: "2025-01-15",
    rating: 5,
    text: "Great time was had by all — the people, the facilities, activities, food and drink were all fantastic. We loved the relaxing atmosphere and great service. The bay was amazing.",
    seed: 803,
    prompt: "aerial white luxury cruise ship sailing Ha Long Bay Vietnam emerald water limestone islands",
  },
  {
    name: "Brent C",
    date: "2024-12-18",
    rating: 5,
    text: "Everything was excellent and so well organized from the food, activities, check in, accommodations, and the staff was above and beyond — kudos!!!",
    seed: 804,
    prompt: "guests kayaking among limestone cliffs Lan Ha Bay Vietnam sunny day travel photo",
  },
  {
    name: "Carolyn R",
    date: "2024-12-03",
    rating: 5,
    text: "Luxurious boat and first class service from all the crew. Large cabins with bath and balcony, sun deck for cocktails and morning Tai Chi. Lovely food and lots to keep you busy.",
    seed: 805,
    prompt: "luxury cruise sundeck cocktails Ha Long Bay Vietnam sunset golden hour guests",
  },
  {
    name: "María José",
    date: "2024-11-20",
    rating: 5,
    text: "Everything was awesome, Tim is the best in service!! The bed and the jacuzzi are some pleasant way to enjoy the vacation. Also they prepare us a special room and dinner.",
    seed: 806,
    prompt: "luxury cruise suite jacuzzi balcony Ha Long Bay Vietnam romantic evening soft light",
  },
] as const;

export const blogPosts = [
  {
    title: "Is Lan Ha Bay luxury cruise worth staying? Suggest 30+ best cruises",
    tag: "Lan Ha Bay",
    seed: 701,
    prompt: "luxury cruise suite balcony Lan Ha Bay Vietnam magazine travel photo",
  },
  {
    title: "Is Lan Ha Bay overnight cruise worth it? Review 5+ best cruises",
    tag: "Overnight",
    seed: 702,
    prompt: "overnight cruise deck dinner Lan Ha Bay Vietnam sunset travel photo",
  },
  {
    title: "Is Lan Ha Bay Cruise 2 Nights Worth Staying? Review 20+ Best Cruises",
    tag: "2 Nights",
    seed: 703,
    prompt: "two night cruise itinerary Ha Long Bay kayaking limestone islands",
  },
  {
    title: "50+ Best 1 Night Cruise Halong Bay – Review overnight cruises",
    tag: "Ha Long Bay",
    seed: 704,
    prompt: "one night Ha Long Bay cruise junk boat emerald water travel photo",
  },
];

export const heroImage = "/img/destinationBg32.webp";

export function cruiseImage(cruise: Cruise, size: "card" | "wide" = "card") {
  return aiImage(cruise.prompt, {
    width: size === "wide" ? 1400 : 800,
    height: size === "wide" ? 900 : 1000,
    seed: cruise.seed,
  });
}
