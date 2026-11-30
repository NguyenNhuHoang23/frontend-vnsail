"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { AdminGuard } from "@/components/admin/AdminGuard";
import { DestinationForm } from "@/components/admin/DestinationForm";
import { useToast } from "@/components/admin/ToastProvider";
import {
  createDestination,
  emptyDestinationPayload,
} from "@/lib/destinations-api";

export default function AdminNewDestinationPage() {
  const router = useRouter();
  const toast = useToast();

  return (
    <AdminGuard>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold text-brand-deep">
              New destination
            </h1>
            <p className="mt-1 text-sm text-muted">Name, image, highlights and bay match</p>
          </div>
          <Link
            href="/admin/destinations"
            className="rounded-full border border-[var(--line)] px-4 py-2 text-sm font-semibold"
          >
            Back to list
          </Link>
        </div>

        <DestinationForm
          initial={emptyDestinationPayload()}
          submitLabel="Create destination"
          onSubmit={async (payload) => {
            await createDestination(payload);
            toast.success("Destination created successfully");
            router.replace("/admin/destinations");
          }}
        />
      </div>
    </AdminGuard>
  );
}
