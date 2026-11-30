"use client";

import { useEffect, useState } from "react";
import { Newspaper } from "lucide-react";
import { AiImage } from "@/components/AiImage";
import {
  NEWS_CATEGORIES,
  fetchPublicNews,
  newsImageUrl,
  type NewsItem,
} from "@/lib/news-api";

const PAGE_SIZE = 12;
const FILTERS = ["All", ...NEWS_CATEGORIES] as const;

const FALLBACK_COVERS = [
  "/img/destinationBg32.webp",
  "/img/image_1863.webp",
  "/img/image_1864.webp",
  "/img/destinationBg.webp",
];

function coverSrc(item: NewsItem) {
  if (item.cover_image) return newsImageUrl(item.cover_image);
  return FALLBACK_COVERS[item.id % FALLBACK_COVERS.length];
}

export function NewsCatalog() {
  const [category, setCategory] = useState<(typeof FILTERS)[number]>("All");
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<NewsItem[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    (async () => {
      setLoading(true);
      setError("");
      try {
        const res = await fetchPublicNews({
          category: category === "All" ? undefined : category,
          page,
          per_page: PAGE_SIZE,
        });
        if (!active) return;
        setItems(res.data || []);
        setTotalPages(Math.max(1, res.last_page || 1));
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Failed to load news");
        setItems([]);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [category, page]);

  const featured = items[0];
  const pageItems = items.slice(1);

  return (
    <section className="bg-white py-10 sm:py-12">
      <div className="mx-auto w-[min(1180px,calc(100%-2rem))]">
        <div className="mb-8 flex flex-wrap gap-2">
          {FILTERS.map((item) => {
            const active = category === item;
            return (
              <button
                key={item}
                type="button"
                onClick={() => {
                  setCategory(item);
                  setPage(1);
                }}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                  active
                    ? "bg-accent text-white"
                    : "border border-[var(--line)] bg-white text-brand-deep hover:border-accent/40 hover:bg-[#f3fafc]"
                }`}
              >
                {item}
              </button>
            );
          })}
        </div>

        {loading && (
          <p className="py-10 text-center text-sm text-muted">Loading news…</p>
        )}

        {!loading && error && (
          <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600">
            {error}
          </p>
        )}

        {!loading && !error && (
          <>
            {featured && (
              <a
                href={`/news/${featured.slug}`}
                className="group relative mb-6 block overflow-hidden rounded-2xl"
              >
                <AiImage
                  src={coverSrc(featured)}
                  alt={featured.title}
                  className="aspect-[16/8] w-full transition duration-700 group-hover:scale-105 sm:aspect-[21/9]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
                <div className="absolute top-4 left-4">
                  <CategoryBadge category={featured.category} />
                </div>
                <div className="absolute inset-x-0 bottom-0 p-5 sm:p-8">
                  <h2 className="max-w-3xl font-[family-name:var(--font-display)] text-xl font-semibold text-white sm:text-3xl">
                    {featured.title}
                  </h2>
                  {featured.excerpt ? (
                    <p className="mt-2 max-w-2xl text-sm text-white/80 sm:text-base">
                      {featured.excerpt}
                    </p>
                  ) : null}
                </div>
              </a>
            )}

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {pageItems.map((post) => (
                <a
                  key={post.id}
                  href={`/news/${post.slug}`}
                  className="group overflow-hidden rounded-2xl border border-[var(--line)] bg-white shadow-[0_8px_24px_rgba(13,58,77,0.04)] transition hover:-translate-y-0.5 hover:shadow-[0_14px_36px_rgba(13,58,77,0.1)]"
                >
                  <div className="relative aspect-[16/11] overflow-hidden">
                    <AiImage
                      src={coverSrc(post)}
                      alt={post.title}
                      className="h-full w-full transition duration-700 group-hover:scale-105"
                    />
                    <div className="absolute top-3 left-3">
                      <CategoryBadge category={post.category} />
                    </div>
                  </div>
                  <div className="space-y-2 p-4 sm:p-5">
                    <h3 className="line-clamp-3 text-base leading-snug font-semibold text-brand-deep">
                      {post.title}
                    </h3>
                    {post.excerpt ? (
                      <p className="line-clamp-2 text-sm text-muted">{post.excerpt}</p>
                    ) : null}
                  </div>
                </a>
              ))}
            </div>

            {items.length === 0 && (
              <div className="rounded-2xl border border-dashed border-[var(--line)] px-6 py-16 text-center text-muted">
                No articles in this category yet.
              </div>
            )}

            {totalPages > 1 && (
              <nav
                className="mt-10 flex flex-wrap items-center justify-center gap-2"
                aria-label="Pagination"
              >
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="rounded-full border border-[var(--line)] px-3 py-1.5 text-sm font-semibold text-brand-deep disabled:opacity-40"
                >
                  Prev
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setPage(n)}
                    className={`grid h-9 w-9 place-items-center rounded-full text-sm font-semibold ${
                      n === page
                        ? "bg-accent text-white"
                        : "border border-[var(--line)] text-brand-deep hover:bg-[#f3fafc]"
                    }`}
                  >
                    {n}
                  </button>
                ))}
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="rounded-full border border-[var(--line)] px-3 py-1.5 text-sm font-semibold text-brand-deep disabled:opacity-40"
                >
                  Next
                </button>
              </nav>
            )}
          </>
        )}
      </div>
    </section>
  );
}

function CategoryBadge({ category }: { category: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 text-[11px] font-bold text-brand-deep shadow">
      <Newspaper className="h-3.5 w-3.5 text-accent" />
      {category}
    </span>
  );
}
