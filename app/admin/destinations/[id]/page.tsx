"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Pencil } from "lucide-react";
import { AdminGuard } from "@/components/admin/AdminGuard";
import {
  destinationImageUrl,
  getAdminDestination,
  type Destination,
} from "@/lib/destinations-api";

export default function AdminDestinationDetailPage() {
  const params = useParams<{ id: string }>();
  const [item, setItem] = useState<Destination | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await getAdminDestination(params.id);
        if (!active) return;
        setItem(res.destination);
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Failed to load destination");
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
              Destination detail
            </h1>
            <p className="mt-1 text-sm text-muted">
              {item ? item.name : "View destination"}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/admin/destinations"
              className="rounded-full border border-[var(--line)] px-4 py-2 text-sm font-semibold"
            >
              Back to list
            </Link>
            {item && (
              <Link
                href={`/admin/destinations/${item.id}/edit`}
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

        {item && (
          <section className="rounded-2xl border border-[var(--line)] bg-white p-5 shadow-[0_8px_24px_rgba(13,58,77,0.05)]">
            <div className="grid gap-4 md:grid-cols-[220px_1fr]">
              <div className="overflow-hidden rounded-xl border border-[var(--line)] bg-[#f7fbfc]">
                {item.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={destinationImageUrl(item.image)}
                    alt={item.name}
                    className="aspect-[4/3] w-full object-cover"
                  />
                ) : (
                  <div className="grid aspect-[4/3] place-items-center text-xs text-muted">
                    No image
                  </div>
                )}
              </div>
              <div className="space-y-2 text-sm">
                <p className="text-xl font-bold text-brand-deep">{item.name}</p>
                <p className="text-muted">/{item.slug}</p>
                <p>
                  <span className="font-semibold text-brand-deep">Tagline:</span>{" "}
                  {item.tagline || "—"}
                </p>
                <p>
                  <span className="font-semibold text-brand-deep">Cruise count:</span>{" "}
                  {item.cruise_count}
                </p>
                <p>
                  <span className="font-semibold text-brand-deep">Home:</span>{" "}
                  {item.show_on_home ? "Yes" : "No"}
                </p>
                <p>
                  <span className="font-semibold text-brand-deep">Status:</span>{" "}
                  {item.is_active ? "Active" : "Hidden"}
                </p>
                <p className="pt-2 leading-relaxed text-muted">
                  {item.description || "No description"}
                </p>
                {item.highlights?.length ? (
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-muted">
                    {item.highlights.map((h) => (
                      <li key={h}>{h}</li>
                    ))}
                  </ul>
                ) : null}
              </div>
            </div>
          </section>
        )}
      </div>
    </AdminGuard>
  );
}
