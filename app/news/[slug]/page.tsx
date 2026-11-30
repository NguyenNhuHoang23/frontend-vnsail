import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { NewsDetailView } from "@/components/NewsDetailView";
import { fetchPublicNewsBySlug } from "@/lib/news-api";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const data = await fetchPublicNewsBySlug(slug);
  if (!data?.news) return { title: "News — VNSAILS" };
  return {
    title: `${data.news.title} | VNSAILS`,
    description: data.news.excerpt || undefined,
  };
}

export default async function NewsDetailPage({ params }: Props) {
  const { slug } = await params;
  const data = await fetchPublicNewsBySlug(slug);
  if (!data?.news) notFound();

  return (
    <>
      <Header />
      <main className="flex-1 bg-[#f5f8fa] pt-[92px]">
        <NewsDetailView article={data.news} related={data.related || []} />
      </main>
      <Footer />
    </>
  );
}
