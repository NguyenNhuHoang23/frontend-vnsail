import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Check } from "lucide-react";
import { AiImage } from "@/components/AiImage";
import { DestinationCatalog } from "@/components/DestinationCatalog";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import {
  destinationImageUrl,
  fetchPublicDestinationBySlug,
} from "@/lib/destinations-api";
import { fetchPublicContact, whatsappHref } from "@/lib/contact-api";
import {
  fetchPublicTours,
  mapPublicTourToCatalog,
} from "@/lib/tours-api";

type Props = {
  params: Promise<{ slug: string }>;
};

const FALLBACKS = [
  "/img/destinationBg32.webp",
  "/img/image_1863.webp",
  "/img/image_1864.webp",
  "/img/destinationBg.webp",
];

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const data = await fetchPublicDestinationBySlug(slug);
  if (!data?.destination) return { title: "Destination — VNSAILS" };
  return {
    title: `${data.destination.name} — Destination | VNSAILS`,
    description: data.destination.description || undefined,
  };
}

export default async function DestinationDetailPage({ params }: Props) {
  const { slug } = await params;
  const data = await fetchPublicDestinationBySlug(slug);
  if (!data?.destination) notFound();

  const dest = data.destination;
  const bayQuery =
    dest.bay_match?.length
      ? dest.bay_match.join(",")
      : dest.name;

  let cruises = [] as ReturnType<typeof mapPublicTourToCatalog>[];
  try {
    const tours = await fetchPublicTours({
      bay: bayQuery,
      per_page: 50,
    });
    cruises = (tours.data || []).map(mapPublicTourToCatalog);
  } catch {
    cruises = [];
  }

  const cruiseCount = cruises.length || dest.cruise_count;
  const cover = dest.image
    ? destinationImageUrl(dest.image)
    : FALLBACKS[dest.id % FALLBACKS.length];

  let wa = "https://wa.me/84926782368";
  try {
    const contactRes = await fetchPublicContact();
    wa = whatsappHref(contactRes.contact.whatsapp || contactRes.contact.phone);
  } catch {
    // keep default
  }

  return (
    <>
      <Header />
      <main className="flex-1 bg-white pt-[92px]">
        <section className="relative overflow-hidden">
          <div className="absolute inset-0">
            <AiImage
              src={cover}
              alt=""
              className="h-full min-h-[300px] w-full"
            />
            <div className="absolute inset-0 bg-[#0b1c24]/62" />
          </div>
          <div className="relative mx-auto w-[min(1100px,calc(100%-2rem))] py-14 text-white sm:py-20">
            <p className="text-xs tracking-wide text-white/75 sm:text-sm">
              <a href="/" className="hover:text-white">
                Home
              </a>
              <span className="mx-2">›</span>
              <a href="/destinations" className="hover:text-white">
                Destinations
              </a>
              <span className="mx-2">›</span>
              {dest.name}
            </p>
            {dest.tagline ? (
              <p className="mt-4 inline-flex rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur">
                {dest.tagline}
              </p>
            ) : null}
            <h1 className="mt-3 font-[family-name:var(--font-display)] text-3xl font-bold sm:text-4xl lg:text-5xl">
              {dest.name}
            </h1>
            {dest.description ? (
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/85 sm:text-base">
                {dest.description}
              </p>
            ) : null}
            <p className="mt-4 text-sm font-semibold text-[#9ad7e8]">
              {cruiseCount} cruise tour{cruiseCount === 1 ? "" : "s"} available
            </p>
          </div>
        </section>

        {(dest.highlights?.length ?? 0) > 0 && (
          <section className="bg-[#f5f8fa] py-10">
            <div className="mx-auto w-[min(1100px,calc(100%-2rem))]">
              <h2 className="font-[family-name:var(--font-display)] text-2xl font-semibold text-brand-deep">
                Why visit {dest.name}?
              </h2>
              <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                {dest.highlights.map((item) => (
                  <li
                    key={item}
                    className="flex gap-2 rounded-xl border border-[var(--line)] bg-white px-4 py-3 text-sm text-muted"
                  >
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        <DestinationCatalog cruises={cruises} destinationName={dest.name} />

        <section className="bg-[#f5f8fa] py-12">
          <div className="mx-auto flex w-[min(1100px,calc(100%-2rem))] flex-col items-start justify-between gap-4 rounded-2xl bg-[linear-gradient(120deg,#17627a,#2b98ba,#4fb0d1)] p-6 text-white sm:flex-row sm:items-center sm:p-8">
            <div>
              <h2 className="text-xl font-bold sm:text-2xl">Plan your {dest.name} trip</h2>
              <p className="mt-2 max-w-xl text-sm text-white/85">
                Chat with VNSAILS specialists for pickup options, cabin advice, and the best seasonal
                deals.
              </p>
            </div>
            <a
              href={wa}
              target="_blank"
              rel="noreferrer"
              className="inline-flex rounded-full bg-white px-5 py-2.5 text-sm font-bold text-accent"
            >
              Contact via WhatsApp
            </a>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
