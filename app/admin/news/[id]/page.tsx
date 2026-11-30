"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Pencil } from "lucide-react";
import { AdminGuard } from "@/components/admin/AdminGuard";
import {
  getAdminNews,
  newsImageUrl,
  type NewsItem,
} from "@/lib/news-api";

export default function AdminNewsDetailPage() {
  const params = useParams<{ id: string }>();
  const [news, setNews] = useState<NewsItem | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await getAdminNews(params.id);
        if (!active) return;
        setNews(res.news);
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Failed to load news");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [params.id]);

  return (
    <AdminGuard>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold text-brand-deep">
              Article detail
            </h1>
            <p className="mt-1 text-sm text-muted">
              {news ? news.title : "View article"}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/admin/news"
              className="rounded-full border border-[var(--line)] px-4 py-2 text-sm font-semibold"
            >
              Back to list
            </Link>
            {news && (
              <Link
                href={`/admin/news/${news.id}/edit`}
                className="btn-accent inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm"
              >
                <Pencil className="h-4 w-4" /> Edit
              </Link>
            )}
          </div>
        </div>

        {loading && <p className="text-sm text-muted">Loading…</p>}
        {error && (
          <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600">
            {error}
          </p>
        )}

        {news && (
          <div className="space-y-5">
            <section className="rounded-2xl border border-[var(--line)] bg-white p-5 shadow-[0_8px_24px_rgba(13,58,77,0.05)]">
              <div className="grid gap-4 md:grid-cols-[240px_1fr]">
                <div className="overflow-hidden rounded-xl border border-[var(--line)] bg-[#f7fbfc]">
                  {news.cover_image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={newsImageUrl(news.cover_image)}
                      alt={news.title}
                      className="aspect-[4/3] w-full object-cover"
                    />
                  ) : (
                    <div className="grid aspect-[4/3] place-items-center text-xs text-muted">
                      No cover
                    </div>
                  )}
                </div>
                <div className="space-y-2 text-sm">
                  <p className="text-xl font-bold text-brand-deep">{news.title}</p>
                  <p className="text-muted">/{news.slug}</p>
                  <p>
                    <span className="font-semibold text-brand-deep">Category:</span>{" "}
                    {news.category}
                  </p>
                  <p>
                    <span className="font-semibold text-brand-deep">Status:</span>{" "}
                    {news.is_published ? "Published" : "Draft"}
                  </p>
                  <p className="pt-1 leading-relaxed text-muted">
                    {news.excerpt || "No excerpt"}
                  </p>
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-[var(--line)] bg-white p-5 shadow-[0_8px_24px_rgba(13,58,77,0.05)]">
              <h2 className="mb-3 text-base font-bold text-brand-deep">Content preview</h2>
              {news.content?.trim() ? (
                <div
                  className="news-prose"
                  dangerouslySetInnerHTML={{ __html: news.content }}
                />
              ) : (
                <p className="text-sm text-muted">No content</p>
              )}
            </section>
          </div>
        )}
      </div>
    </AdminGuard>
  );
}
