import type { Metadata } from "next";
import { AboutUsView } from "@/components/AboutUsView";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";

export const metadata: Metadata = {
  title: "About Us — VNSAILS Vietnam Yachting & Cruises",
  description:
    "Learn about VNSAILS — easy, reliable Ha Long Bay cruise booking with local experts, best prices, and heartfelt service.",
};

export default function AboutUsPage() {
  return (
    <>
      <Header />
      <main className="flex-1 bg-white pt-[92px]">
        <AboutUsView />
      </main>
      <Footer />
    </>
  );
}
