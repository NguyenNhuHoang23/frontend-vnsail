import type { Metadata } from "next";
import { Suspense } from "react";
import { AiImage } from "@/components/AiImage";
import { CruiseToursCatalog } from "@/components/CruiseToursCatalog";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";

export const metadata: Metadata = {
  title: "Cruise Tours — VNSAILS Vietnam Yachting & Cruises",
  description:
    "Browse Ha Long Bay, Lan Ha Bay, and Bai Tu Long Bay cruise tours. Filter by destination, duration, price, and amenities.",
};

export default function CruiseToursPage() {
  return (
    <>
      <Header />
      <main className="flex-1 bg-white pt-[92px]">
        {/* Hero */}
        <section className="relative overflow-hidden">
          <div className="absolute inset-0">
            <AiImage
              src="/img/destinationBg32.webp"
              alt=""
              className="h-full min-h-[280px] w-full"
            />
            <div className="absolute inset-0 bg-[#0b1c24]/62" />
          </div>
          <div className="relative mx-auto w-[min(1100px,calc(100%-2rem))] py-14 text-center text-white sm:py-20">
            <p className="text-xs tracking-wide text-white/75 sm:text-sm">
              <a href="/" className="hover:text-white">
                Home
              </a>
              <span className="mx-2">›</span>
              Our Cruise Tour
            </p>
            <h1 className="mt-4 font-[family-name:var(--font-display)] text-3xl font-bold sm:text-4xl lg:text-5xl">
              Cruise Tours
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-white/85 sm:text-base">
              Ha Long Bay, a UNESCO World Heritage Site, is famous for its emerald waters and over
              1,600 limestone islands. A cruise here offers activities like kayaking, exploring
              caves, and enjoying local cuisine — a perfect blend of adventure and relaxation.
            </p>
          </div>
        </section>

        <Suspense fallback={<div className="py-16 text-center text-sm text-muted">Loading cruises…</div>}>
          <CruiseToursCatalog />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}
