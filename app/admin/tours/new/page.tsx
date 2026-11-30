"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { AdminGuard } from "@/components/admin/AdminGuard";
import { TourForm } from "@/components/admin/TourForm";
import { useToast } from "@/components/admin/ToastProvider";
import { createTour, emptyTourPayload } from "@/lib/admin-api";

export default function AdminNewTourPage() {
  const router = useRouter();
  const toast = useToast();

  return (
    <AdminGuard>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold text-brand-deep">
              New tour
            </h1>
            <p className="mt-1 text-sm text-muted">
              Fill fields like the cruise detail page
            </p>
          </div>
          <Link
            href="/admin/tours"
            className="rounded-full border border-[var(--line)] px-4 py-2 text-sm font-semibold"
          >
            Back to list
          </Link>
        </div>

        <TourForm
          initial={emptyTourPayload()}
          submitLabel="Create tour"
          onSubmit={async (payload) => {
            await createTour(payload);
            toast.success("Tour created successfully");
            router.replace("/admin/tours");
          }}
        />
      </div>
    </AdminGuard>
  );
}
