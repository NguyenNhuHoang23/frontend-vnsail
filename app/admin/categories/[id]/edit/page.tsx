"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AdminGuard } from "@/components/admin/AdminGuard";
import { CategoryForm } from "@/components/admin/CategoryForm";
import { useToast } from "@/components/admin/ToastProvider";
import {
  categoryToPayload,
  getAdminCategory,
  updateCategory,
  type CategoryPayload,
} from "@/lib/categories-api";

export default function AdminEditCategoryPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const toast = useToast();
  const [initial, setInitial] = useState<CategoryPayload | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await getAdminCategory(params.id);
        if (!active) return;
        setInitial(categoryToPayload(res.category));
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
              Edit category
            </h1>
            <p className="mt-1 text-sm text-muted">Update title, description and image</p>
          </div>
          <Link
            href="/admin/categories"
            className="rounded-full border border-[var(--line)] px-4 py-2 text-sm font-semibold"
          >
            Back to list
          </Link>
        </div>

        {loading && <p className="text-sm text-muted">Loading category…</p>}
        {error && (
          <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600">
            {error}
          </p>
        )}
        {initial && (
          <CategoryForm
            initial={initial}
            submitLabel="Save changes"
            onSubmit={async (payload) => {
              await updateCategory(params.id, payload);
              toast.success("Category updated successfully");
              router.replace("/admin/categories");
            }}
          />
        )}
      </div>
    </AdminGuard>
  );
}
