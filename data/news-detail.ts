import { newsPosts, type NewsPost } from "@/data/news";

export type NewsSection = {
  id: string;
  title: string;
  paragraphs?: string[];
  bullets?: { label: string; text: string }[];
  children?: { id: string; title: string; paragraphs?: string[]; bullets?: string[] }[];
};

export type NewsArticle = NewsPost & {
  slug: string;
  intro: string;
  sections: NewsSection[];
  faqs: { q: string; a: string }[];
  cta: string;
};

export function newsSlug(title: string) {
  return title
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

const slugOverrides: Record<string, string> = {
  "lanha-luxury-worth": "lan-ha-bay-luxury-cruise",
};

function defaultSections(post: NewsPost): NewsSection[] {
  return [
    {
      id: "overview",
      title: `1. Overview: ${post.title}`,
      paragraphs: [
        post.excerpt,
        `Travelers often ask whether this experience is worth the budget. With VNSAILS local insights, you can compare routes, amenities, and seasonal pricing before you book.`,
      ],
      bullets: [
        {
          label: "What to expect",
          text: "Scenic limestone landscapes, curated activities, and comfortable onboard service.",
        },
        {
          label: "Who it suits",
          text: "Couples, families, and groups looking for a balanced mix of adventure and relaxation.",
        },
        {
          label: "Booking tip",
          text: "Reserve early for weekends and holidays to secure preferred cabin types.",
        },
      ],
    },
    {
      id: "prices",
      title: "2. Price guide",
      paragraphs: [
        "Prices vary by season, cabin class, and tour length. Below is a practical reference range:",
      ],
      bullets: [
        { label: "Day cruise", text: "From about $58 – $120 USD per person." },
        { label: "2 days 1 night", text: "About $130 – $305 USD per person." },
        { label: "3 days 2 nights", text: "About $230 – $560 USD per person." },
      ],
    },
    {
      id: "tips",
      title: "3. Extra tips",
      paragraphs: [
        "Visit from March to May or September to November for cooler weather and clearer views.",
      ],
      bullets: [
        {
          label: "Pack smart",
          text: "Bring swimwear, sunscreen, a light jacket, and a waterproof pouch for devices.",
        },
        {
          label: "Stay safe",
          text: "Wear a life jacket for water activities and follow crew instructions on deck.",
        },
      ],
    },
  ];
}

const lanHaLuxurySections: NewsSection[] = [
  {
    id: "worth-it",
    title: "1. Is it worth staying on a Lan Ha Bay luxury cruise?",
    paragraphs: [
      "Deciding whether a Lan Ha Bay luxury overnight cruise is “worth it” depends on your priorities, budget, and expectations. Many travelers choose this option for richer scenery, quieter waters, and stronger onboard amenities.",
    ],
    bullets: [
      {
        label: "Diverse Experiences",
        text: "Visit Ong Cam Area, Viet Hai Village, Van Boi Area, and caves. Kayak or swim in clear blue waters to experience Lan Ha Bay fully.",
      },
      {
        label: "Abundant Amenities",
        text: "Pools, bars, Jacuzzis, sundecks, and private balconies give guests space to relax and enjoy bay views anytime.",
      },
      {
        label: "Quality Cuisine",
        text: "Vietnamese and international menus with seafood sourced from local fishing villages, prepared by experienced chefs.",
      },
    ],
  },
  {
    id: "price",
    title: "2. Lan Ha Bay luxury cruise price",
    paragraphs: [
      "The price depends on tour duration, itinerary, amenities, and booking time. Book between May and September and avoid public holidays or Tet for better rates.",
    ],
    bullets: [
      { label: "1 day cruise", text: "From about $58 USD." },
      { label: "2 days 1 night", text: "About $133 – $304 USD." },
      { label: "3 days 2 nights", text: "About $234 – $556 USD." },
    ],
  },
  {
    id: "top-cruises",
    title: "3. Top best Lan Ha Bay luxury cruises",
    paragraphs: [
      "Below are popular Lan Ha Bay luxury cruises offering strong amenities at competitive value:",
    ],
    children: [
      {
        id: "mon-cheri",
        title: "3.1. Mon Cheri Cruise",
        bullets: [
          "Price: From $181 USD",
          "Cabins: 42",
          "Route: Hanoi – Lan Ha Bay – Hanoi",
          "Pickup: Old Quarter hotels / Tuan Chau Port",
        ],
        paragraphs: [
          "Balcony cabins offer privacy and bay views. A four-season Jacuzzi on the sundeck provides deep relaxation year-round.",
        ],
      },
      {
        id: "rita",
        title: "3.2. Rita Cruise",
        bullets: [
          "Price: From $155 USD",
          "Cabins: 32",
          "Route: Hanoi – Lan Ha Bay – Hanoi",
        ],
        paragraphs: [
          "Guests are welcomed with refreshing drinks, then enjoy seafood-focused meals and morning sightseeing around caves and swimming spots.",
        ],
      },
      {
        id: "peony",
        title: "3.3. Peony Cruise",
        bullets: [
          "Price: From $166 USD",
          "Cabins: 40",
          "Route: Hanoi – Lan Ha Bay – Hanoi",
        ],
        paragraphs: [
          "Known for spa options, cooking class, night squid fishing, and a lively sundeck bar for evening drinks.",
        ],
      },
    ],
  },
  {
    id: "compare",
    title: "4. How does a luxury Lan Ha Bay cruise differ from Ha Long Bay?",
    bullets: [
      {
        label: "Crowd Levels",
        text: "Lan Ha Bay usually has fewer boats and a more peaceful atmosphere.",
      },
      {
        label: "Itinerary & Activities",
        text: "Often includes cycling in Viet Hai Village and deeper nature immersion.",
      },
      {
        label: "Vessel Age",
        text: "Many newer luxury vessels operate in Lan Ha Bay.",
      },
    ],
  },
  {
    id: "extra-tips",
    title: "5. Extra tips",
    bullets: [
      {
        label: "Best Time to Visit",
        text: "March–May or September–November for cooler weather and outdoor activities.",
      },
      {
        label: "Essential Items",
        text: "Swimwear, sunscreen, hat, waterproof bag, and some cash for souvenirs.",
      },
      {
        label: "Stay Safe",
        text: "Follow cruise rules and wear a life jacket for water activities.",
      },
    ],
  },
];

function buildArticle(post: NewsPost): NewsArticle {
  const isLanHaLuxury = post.id === "lanha-luxury-worth";
  return {
    ...post,
    slug: slugOverrides[post.id] ?? newsSlug(post.title),
    intro: isLanHaLuxury
      ? "Can a Lan Ha Bay luxury cruise truly offer travelers a more relaxing space and extended experience? Let’s join VNSAILS as we delve into Lan Ha Bay luxury cruise reviews."
      : `${post.excerpt} In this guide, VNSAILS shares practical tips so you can plan with confidence.`,
    sections: isLanHaLuxury ? lanHaLuxurySections : defaultSections(post),
    faqs: [
      {
        q: "How much does this experience usually cost?",
        a: "Expect day trips from around $58 and overnight luxury options commonly from $130 – $350+ per person depending on season and cabin.",
      },
      {
        q: "Can dietary restrictions be accommodated?",
        a: "Yes. Inform us at least one week in advance for vegetarian, vegan, gluten-free, or allergy-friendly meals.",
      },
    ],
    cta: "Get the best cruise tour deals with VNSAILS — local experts, transparent prices, and 24/7 support.",
  };
}

export const newsArticles: NewsArticle[] = newsPosts.map(buildArticle);

export function getNewsBySlug(slug: string) {
  return (
    newsArticles.find((a) => a.slug === slug || a.id === slug) ?? null
  );
}

export function getRelatedNews(slug: string, limit = 3) {
  const current = getNewsBySlug(slug);
  if (!current) return newsArticles.slice(0, limit);
  return newsArticles
    .filter((a) => a.slug !== current.slug)
    .sort((a, b) => {
      const aSame = a.category === current.category ? 1 : 0;
      const bSame = b.category === current.category ? 1 : 0;
      return bSame - aSame;
    })
    .slice(0, limit);
}
