"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { AdminGuard } from "@/components/admin/AdminGuard";
import { CategoryForm } from "@/components/admin/CategoryForm";
import { useToast } from "@/components/admin/ToastProvider";
import { createCategory, emptyCategoryPayload } from "@/lib/categories-api";

export default function AdminNewCategoryPage() {
  const router = useRouter();
  const toast = useToast();

  return (
    <AdminGuard>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold text-brand-deep">
              New category
            </h1>
            <p className="mt-1 text-sm text-muted">Title, description and image</p>
          </div>
          <Link
            href="/admin/categories"
            className="rounded-full border border-[var(--line)] px-4 py-2 text-sm font-semibold"
          >
            Back to list
          </Link>
        </div>

        <CategoryForm
          initial={emptyCategoryPayload()}
          submitLabel="Create category"
          onSubmit={async (payload) => {
            await createCategory(payload);
            toast.success("Category created successfully");
            router.replace("/admin/categories");
          }}
        />
      </div>
    </AdminGuard>
  );
}
