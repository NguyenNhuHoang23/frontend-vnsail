"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { AdminGuard } from "@/components/admin/AdminGuard";
import { NewsForm } from "@/components/admin/NewsForm";
import { useToast } from "@/components/admin/ToastProvider";
import { createNews, emptyNewsPayload } from "@/lib/news-api";

export default function AdminNewNewsPage() {
  const router = useRouter();
  const toast = useToast();

  return (
    <AdminGuard>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold text-brand-deep">
              New article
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

        <NewsForm
          initial={emptyNewsPayload()}
          submitLabel="Create article"
          onSubmit={async (payload) => {
            await createNews(payload);
            toast.success("News created successfully");
            router.replace("/admin/news");
          }}
        />
      </div>
    </AdminGuard>
  );
}
