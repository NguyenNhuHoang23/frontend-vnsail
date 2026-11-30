import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CruiseDetailView } from "@/components/CruiseDetailView";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import {
  fetchPublicTourBySlug,
  mapPublicTourToDetail,
} from "@/lib/tours-api";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const data = await fetchPublicTourBySlug(slug);
  if (!data?.tour) return { title: "Cruise Tour — VNSAILS" };
  return {
    title: `${data.tour.name} — Itinerary & Booking | VNSAILS`,
    description: data.tour.overview || undefined,
  };
}

export default async function CruiseDetailPage({ params }: Props) {
  const { slug } = await params;
  const data = await fetchPublicTourBySlug(slug);
  if (!data?.tour) notFound();

  const cruise = mapPublicTourToDetail(data.tour);
  const related = (data.related || []).map(mapPublicTourToDetail);

  return (
    <>
      <Header />
      <main className="flex-1 bg-white pt-[92px]">
        <CruiseDetailView cruise={cruise} related={related} />
      </main>
      <Footer />
    </>
  );
}
