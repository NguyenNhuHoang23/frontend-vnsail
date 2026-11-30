import type { Metadata } from "next";
import { AiImage } from "@/components/AiImage";
import { DestinationsIndex } from "@/components/DestinationsIndex";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";

export const metadata: Metadata = {
  title: "Destinations — VNSAILS",
  description:
    "Explore Ha Long Bay, Lan Ha Bay, Bai Tu Long Bay and more Vietnam destinations with VNSAILS cruise tours.",
};

export default function DestinationsIndexPage() {
  return (
    <>
      <Header />
      <main className="flex-1 bg-white pt-[92px]">
        <section className="relative overflow-hidden">
          <div className="absolute inset-0">
            <AiImage
              src="/img/destinationBg32.webp"
              alt=""
              className="h-full min-h-[260px] w-full"
            />
            <div className="absolute inset-0 bg-[#0b1c24]/62" />
          </div>
          <div className="relative mx-auto w-[min(1100px,calc(100%-2rem))] py-14 text-center text-white sm:py-16">
            <p className="text-xs tracking-wide text-white/75 sm:text-sm">
              <a href="/" className="hover:text-white">
                Home
              </a>
              <span className="mx-2">›</span>
              Destinations
            </p>
            <h1 className="mt-4 font-[family-name:var(--font-display)] text-3xl font-bold sm:text-4xl lg:text-5xl">
              Destinations
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-white/85 sm:text-base">
              Choose a destination and discover matching cruise tours, routes, and local travel tips
              from VNSAILS.
            </p>
          </div>
        </section>

        <section className="py-12">
          <div className="mx-auto w-[min(1180px,calc(100%-2rem))]">
            <DestinationsIndex />
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
