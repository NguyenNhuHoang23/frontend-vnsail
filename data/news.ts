export type NewsCategory =
  | "Cruise Travel Experience"
  | "Cruises news"
  | "Entertainment"
  | "Life Style";

export type NewsPost = {
  id: string;
  title: string;
  category: NewsCategory;
  excerpt: string;
  seed: number;
  prompt: string;
  featured?: boolean;
};

export const newsCategories = [
  "All",
  "Cruise Travel Experience",
  "Cruises news",
  "Entertainment",
  "Life Style",
] as const;

export const newsPosts: NewsPost[] = [
  {
    id: "best-day-tour-2025",
    title: "Best Halong Bay cruise day tour – Review Top 10 (Update 2025)",
    category: "Cruises news",
    excerpt:
      "Compare the top day cruises in Ha Long Bay for scenery, food, activities, and value in 2025.",
    seed: 801,
    prompt: "Ha Long Bay day cruise limestone islands sunset junk boat Vietnam",
    featured: true,
  },
  {
    id: "lanha-luxury-worth",
    title: "Is Lan Ha Bay luxury cruise worth staying? Suggest 30+ best cruises",
    category: "Cruises news",
    excerpt: "A practical guide to choosing luxury Lan Ha Bay overnight cruises that match your budget.",
    seed: 802,
    prompt: "luxury cruise suite balcony Lan Ha Bay Vietnam magazine travel photo",
  },
  {
    id: "lanha-overnight",
    title: "Is Lan Ha Bay overnight cruise worth it? Review 5+ best cruises",
    category: "Cruises news",
    excerpt: "Review overnight itineraries, cabin styles, and must-do activities in Lan Ha Bay.",
    seed: 803,
    prompt: "overnight cruise deck dinner Lan Ha Bay Vietnam sunset travel photo",
  },
  {
    id: "lanha-2-nights",
    title: "Is Lan Ha Bay Cruise 2 Nights Worth Staying? Review 20+ Best Cruises",
    category: "Cruises news",
    excerpt: "Why a 2-night cruise can be the best way to explore quiet corners of Lan Ha Bay.",
    seed: 804,
    prompt: "two night cruise itinerary Ha Long Bay kayaking limestone islands",
  },
  {
    id: "1-night-halong",
    title: "50+ Best 1 Night Cruise Halong Bay – Review overnight cruises",
    category: "Cruises news",
    excerpt: "Shortlist of reliable 1-night Ha Long Bay cruises with clear price and route notes.",
    seed: 805,
    prompt: "one night Ha Long Bay cruise junk boat emerald water travel photo",
  },
  {
    id: "golf-cruise",
    title: "5+ Best Cruise With Golf in Halong Bay – Reviews, Prices",
    category: "Cruises news",
    excerpt: "Combine bay sailing with golf experiences near Ha Long — options and price ranges.",
    seed: 806,
    prompt: "golf course seaside Ha Long Bay Vietnam luxury travel lifestyle",
  },
  {
    id: "best-food-halong",
    title: "Best Food in Halong Bay – Top 20 Must-Try",
    category: "Life Style",
    excerpt: "From fresh seafood to cruise-set menus, discover must-try dishes around Ha Long Bay.",
    seed: 807,
    prompt: "Vietnamese seafood feast Ha Long Bay cruise dining table travel food photo",
  },
  {
    id: "fishing-villages",
    title: "Top 6 unique Halong Bay fishing villages & story behind",
    category: "Entertainment",
    excerpt: "Stories and tips for visiting floating villages and learning local bay culture.",
    seed: 808,
    prompt: "Ha Long Bay floating fishing village wooden boats limestone cliffs",
  },
  {
    id: "cong-dam",
    title: "Cong Dam Area – Is it worth visiting? Update 2025",
    category: "Cruises news",
    excerpt: "What to expect in Cong Dam: scenery, activities, and which cruises pass through.",
    seed: 809,
    prompt: "Cong Dam Ha Long Bay quiet lagoon kayaking Vietnam limestone",
  },
  {
    id: "cua-van",
    title: "Cua Van Floating Village best reviews – Tips for exploring 2025",
    category: "Entertainment",
    excerpt: "Best time to visit, what to bring, and how cruises include Cua Van in the itinerary.",
    seed: 810,
    prompt: "Cua Van floating village Ha Long Bay Vietnam cultural travel photo",
  },
  {
    id: "cruise-price-budget",
    title: "101+ Best Halong Bay Cruise Price For Your Budget",
    category: "Cruise Travel Experience",
    excerpt: "Price bands from budget day trips to luxury overnight stays — plan smarter.",
    seed: 811,
    prompt: "traveler checking cruise brochure Ha Long Bay Vietnam budget travel",
  },
  {
    id: "viet-hai",
    title: "Viet Hai Village best reviews – Explore to the fullest 2025",
    category: "Entertainment",
    excerpt: "Bike trails, village life, and how to fit Viet Hai into a Lan Ha Bay cruise day.",
    seed: 812,
    prompt: "Viet Hai village Cat Ba countryside Vietnam bicycle travel photo",
  },
  {
    id: "how-to-book",
    title: "How to book Halong Bay Cruise – 3 best ways and useful tips",
    category: "Cruise Travel Experience",
    excerpt: "Book online, via local experts, or last-minute — pros, cons, and safety tips.",
    seed: 813,
    prompt: "booking cruise online laptop travel planning Ha Long Bay Vietnam",
  },
  {
    id: "packing-list",
    title: "What to pack for a Ha Long Bay overnight cruise",
    category: "Cruise Travel Experience",
    excerpt: "A simple packing checklist for day trips and overnight sailing in Northern Vietnam.",
    seed: 814,
    prompt: "travel packing flatlay swimsuit sunscreen hat cruise vacation",
  },
  {
    id: "sunset-moments",
    title: "Best sunset spots on Ha Long Bay cruises",
    category: "Life Style",
    excerpt: "Where to stand on deck for golden-hour photos and quiet sunset cocktails.",
    seed: 815,
    prompt: "sunset cocktail sundeck luxury cruise Ha Long Bay Vietnam",
  },
  {
    id: "kayak-tips",
    title: "Kayaking in Ha Long & Lan Ha Bay — beginner tips",
    category: "Entertainment",
    excerpt: "Safety, best lagoons, and how cruises organize kayak sessions for first-timers.",
    seed: 816,
    prompt: "kayaking emerald lagoon Ha Long Bay Vietnam limestone cliffs",
  },
];

export function newsImage(post: NewsPost) {
  const images = [
    "/img/destinationBg32.webp",
    "/img/image_1863.webp",
    "/img/image_1864.webp",
    "/img/destinationBg.webp",
  ];
  return images[Math.abs(post.seed) % images.length];
}
