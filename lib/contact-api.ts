import { getAdminToken, getApiBaseUrl } from "@/lib/admin-auth";

export type ContactAddress = {
  line: string;
  phone: string | null;
};

export type ContactOffice = {
  city: string;
  addresses: ContactAddress[];
};

export type PaymentMethod = {
  name: string;
  image_url: string | null;
};

export type ContactSettings = {
  id: number;
  phone: string | null;
  whatsapp: string | null;
  zalo: string | null;
  email: string | null;
  facebook_url: string | null;
  instagram_url: string | null;
  tiktok_url: string | null;
  offices: ContactOffice[];
  payment_methods: PaymentMethod[];
  created_at?: string;
  updated_at?: string;
};

export type ContactPayload = {
  phone: string;
  whatsapp: string;
  zalo: string;
  email: string;
  facebook_url: string;
  instagram_url: string;
  tiktok_url: string;
  offices: ContactOffice[];
  payment_methods: PaymentMethod[];
};

export const defaultPaymentMethods: PaymentMethod[] = [
  { name: "PayPal", image_url: null },
  { name: "Mastercard", image_url: null },
  { name: "Visa", image_url: null },
  { name: "Amex", image_url: null },
  { name: "Discover", image_url: null },
  { name: "JCB", image_url: null },
  { name: "UnionPay", image_url: null },
  { name: "G Pay", image_url: null },
  { name: "Apple Pay", image_url: null },
  { name: "Klarna", image_url: null },
];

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

export const defaultContactSettings: ContactSettings = {
  id: 0,
  phone: "+84 92 678 2368",
  whatsapp: "84926782368",
  zalo: "84926782368",
  email: "hello@vnsail.tours",
  facebook_url: "https://facebook.com",
  instagram_url: "https://instagram.com",
  tiktok_url: "https://tiktok.com",
  offices: [
    {
      city: "Ha Noi",
      addresses: [
        {
          line: "5 Au Trieu street, Hoan Kiem District, Ha Noi, Viet Nam",
          phone: "+84 92 678 2368",
        },
        {
          line: "22 Tho Xuong Street, Hoan Kiem District, Hanoi, Vietnam",
          phone: "+84 92 678 2368",
        },
      ],
    },
    {
      city: "Halong City",
      addresses: [
        {
          line: "Tuan Chau Marina, Ha Long City, Quang Ninh, Viet Nam",
          phone: "+84 92 678 2368",
        },
      ],
    },
  ],
  payment_methods: defaultPaymentMethods,
};

export function contactToPayload(contact: ContactSettings): ContactPayload {
  return {
    phone: contact.phone || "",
    whatsapp: contact.whatsapp || "",
    zalo: contact.zalo || "",
    email: contact.email || "",
    facebook_url: contact.facebook_url || "",
    instagram_url: contact.instagram_url || "",
    tiktok_url: contact.tiktok_url || "",
    offices: contact.offices?.length
      ? contact.offices.map((o) => ({
          city: o.city,
          addresses: o.addresses?.length
            ? o.addresses.map((a) => ({
                line: a.line,
                phone: a.phone || "",
              }))
            : [{ line: "", phone: "" }],
        }))
      : [
          {
            city: "",
            addresses: [{ line: "", phone: "" }],
          },
        ],
    payment_methods: contact.payment_methods?.length
      ? contact.payment_methods.map((m) => ({
          name: m.name || "",
          image_url: m.image_url || null,
        }))
      : defaultPaymentMethods.map((m) => ({ ...m })),
  };
}

export function whatsappHref(value: string | null | undefined) {
  if (!value) return "https://wa.me/84926782368";
  if (/^https?:\/\//i.test(value)) return value;
  const digits = value.replace(/\D+/g, "");
  return digits ? `https://wa.me/${digits}` : value;
}

export function zaloHref(value: string | null | undefined) {
  if (!value) return "#";
  if (/^https?:\/\//i.test(value)) return value;
  const digits = value.replace(/\D+/g, "");
  return digits ? `https://zalo.me/${digits}` : value;
}

export function telHref(value: string | null | undefined) {
  if (!value) return "#";
  return `tel:${value.replace(/\s+/g, "")}`;
}

export async function fetchPublicContact() {
  const res = await fetch(`${getApiBaseUrl()}/contact`, {
    headers: { Accept: "application/json" },
    cache: "no-store",
  });
  if (!res.ok) throw new Error("Failed to load contact settings");
  return (await res.json()) as { contact: ContactSettings };
}

export async function getAdminContact() {
  return adminFetch<{ contact: ContactSettings }>("/admin/contact");
}

export async function updateContact(payload: ContactPayload) {
  return adminFetch<{ message: string; contact: ContactSettings }>("/admin/contact", {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}
