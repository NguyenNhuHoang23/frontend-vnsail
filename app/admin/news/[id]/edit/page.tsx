"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AdminGuard } from "@/components/admin/AdminGuard";
import { NewsForm } from "@/components/admin/NewsForm";
import { useToast } from "@/components/admin/ToastProvider";
import {
  getAdminNews,
  newsToPayload,
  updateNews,
  type NewsPayload,
} from "@/lib/news-api";

export default function AdminEditNewsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const toast = useToast();
  const [initial, setInitial] = useState<NewsPayload | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await getAdminNews(params.id);
        if (!active) return;
        setInitial(newsToPayload(res.news));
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
              Edit article
            </h1>
            <p className="mt-1 text-sm text-muted">
              Paste từ Word / Docs — giữ đậm, heading, list và ảnh
            </p>
          </div>
          <Link
            href="/admin/news"
            className="rounded-full border border-[var(--line)] px-4 py-2 text-sm font-semibold"
          >
            Back to list
          </Link>
        </div>

        {loading && <p className="text-sm text-muted">Loading article…</p>}
        {error && (
          <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600">
            {error}
          </p>
        )}
        {initial && (
          <NewsForm
            initial={initial}
            submitLabel="Save changes"
            onSubmit={async (payload) => {
              await updateNews(params.id, payload);
              toast.success("News updated successfully");
              router.replace("/admin/news");
            }}
          />
        )}
      </div>
    </AdminGuard>
  );
}
