"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Pencil } from "lucide-react";
import { AdminGuard } from "@/components/admin/AdminGuard";
import {
  categoryImageUrl,
  getAdminCategory,
  type Category,
} from "@/lib/categories-api";

export default function AdminCategoryDetailPage() {
  const params = useParams<{ id: string }>();
  const [category, setCategory] = useState<Category | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await getAdminCategory(params.id);
        if (!active) return;
        setCategory(res.category);
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Failed to load category");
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
              Category detail
            </h1>
            <p className="mt-1 text-sm text-muted">
              {category ? category.title : "View category"}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/admin/categories"
              className="rounded-full border border-[var(--line)] px-4 py-2 text-sm font-semibold"
            >
              Back to list
            </Link>
            {category && (
              <Link
                href={`/admin/categories/${category.id}/edit`}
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

        {category && (
          <section className="rounded-2xl border border-[var(--line)] bg-white p-5 shadow-[0_8px_24px_rgba(13,58,77,0.05)]">
            <div className="grid gap-4 md:grid-cols-[220px_1fr]">
              <div className="overflow-hidden rounded-xl border border-[var(--line)] bg-[#f7fbfc]">
                {category.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={categoryImageUrl(category.image)}
                    alt={category.title}
                    className="aspect-[4/5] w-full object-cover"
                  />
                ) : (
                  <div className="grid aspect-[4/5] place-items-center text-xs text-muted">
                    No image
                  </div>
                )}
              </div>
              <div className="space-y-2 text-sm">
                <p className="text-xl font-bold text-brand-deep">{category.title}</p>
                <p className="text-muted">/{category.slug}</p>
                <p>
                  <span className="font-semibold text-brand-deep">Sort:</span>{" "}
                  {category.sort_order}
                </p>
                <p>
                  <span className="font-semibold text-brand-deep">Status:</span>{" "}
                  {category.is_active ? "Active" : "Hidden"}
                </p>
                <p className="pt-2 leading-relaxed text-muted">
                  {category.description || "No description"}
                </p>
              </div>
            </div>
          </section>
        )}
      </div>
    </AdminGuard>
  );
}
