"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Eye, Pencil, Plus, Trash2 } from "lucide-react";
import { AdminGuard } from "@/components/admin/AdminGuard";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { useToast } from "@/components/admin/ToastProvider";
import { deleteTour, getMediaUrl, listTours, type Tour } from "@/lib/admin-api";

export default function AdminToursPage() {
  const toast = useToast();
  const [tours, setTours] = useState<Tour[]>([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [pendingDelete, setPendingDelete] = useState<Tour | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = async (search = q) => {
    setLoading(true);
    setError("");
    try {
      const res = await listTours({ q: search || undefined });
      setTours(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load tours");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load("");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await deleteTour(pendingDelete.id);
      setTours((prev) => prev.filter((t) => t.id !== pendingDelete.id));
      setPendingDelete(null);
      toast.success("Tour deleted successfully");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Delete failed");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AdminGuard>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold text-brand-deep">
              Tours
            </h1>
            <p className="mt-1 text-sm text-muted">CRUD cruise tours for detail pages</p>
          </div>
          <Link
            href="/admin/tours/new"
            className="btn-accent inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm"
          >
            <Plus className="h-4 w-4" /> New tour
          </Link>
        </div>

        <form
          className="flex flex-wrap gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            void load(q);
          }}
        >
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search name, slug, bay…"
            className="h-10 min-w-[240px] flex-1 rounded-xl border border-[var(--line)] bg-white px-3 outline-none focus:border-accent"
          />
          <button
            type="submit"
            className="h-10 rounded-xl border border-[var(--line)] bg-white px-4 text-sm font-semibold"
          >
            Search
          </button>
        </form>

        {error && (
          <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600">
            {error}
          </p>
        )}

        <div className="overflow-hidden rounded-2xl border border-[var(--line)] bg-white shadow-[0_8px_24px_rgba(13,58,77,0.05)]">
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-[#f7fbfc] text-xs uppercase tracking-wide text-muted">
                <tr>
                  <th className="px-4 py-3 font-semibold">Tour</th>
                  <th className="px-4 py-3 font-semibold">Bay</th>
                  <th className="px-4 py-3 font-semibold">Price</th>
                  <th className="px-4 py-3 font-semibold">Seats</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-muted">
                      Loading…
                    </td>
                  </tr>
                ) : tours.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-muted">
                      No tours found
                    </td>
                  </tr>
                ) : (
                  tours.map((tour) => (
                    <tr key={tour.id} className="border-t border-[var(--line)]">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="h-12 w-16 overflow-hidden rounded-lg border border-[var(--line)] bg-[#f7fbfc]">
                            {tour.cover_image ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={getMediaUrl(tour.cover_image)}
                                alt=""
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="grid h-full place-items-center text-[10px] text-muted">
                                No img
                              </div>
                            )}
                          </div>
                          <div>
                            <p className="font-semibold text-brand-deep">{tour.name}</p>
                            <p className="text-xs text-muted">/{tour.slug}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-muted">{tour.bay}</td>
                      <td className="px-4 py-3 font-semibold text-accent">
                        {tour.price == null ? "Updating" : `$${tour.price}`}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                            (tour.available_seats ?? 0) > 0
                              ? "bg-[#dff3f2] text-accent"
                              : "bg-red-50 text-red-600"
                          }`}
                        >
                          {tour.available_seats ?? 0}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                            tour.is_published && (tour.available_seats ?? 0) > 0
                              ? "bg-[#dff3f2] text-accent"
                              : "bg-[#f1f3f4] text-muted"
                          }`}
                        >
                          {!tour.is_published || (tour.available_seats ?? 0) <= 0
                            ? "Closed"
                            : "Published"}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <Link
                            href={`/admin/tours/${tour.id}`}
                            className="inline-flex items-center gap-1 rounded-lg border border-[var(--line)] px-2.5 py-1.5 text-xs font-semibold hover:border-accent hover:text-accent"
                          >
                            <Eye className="h-3.5 w-3.5" /> View
                          </Link>
                          <Link
                            href={`/admin/tours/${tour.id}/edit`}
                            className="inline-flex items-center gap-1 rounded-lg border border-[var(--line)] px-2.5 py-1.5 text-xs font-semibold hover:border-accent hover:text-accent"
                          >
                            <Pencil className="h-3.5 w-3.5" /> Edit
                          </Link>
                          <button
                            type="button"
                            onClick={() => setPendingDelete(tour)}
                            className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1.5 text-xs font-semibold text-red-500 hover:bg-red-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" /> Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <ConfirmDialog
          open={Boolean(pendingDelete)}
          title="Delete tour?"
          description={
            pendingDelete
              ? `Are you sure you want to delete "${pendingDelete.name}"? This action cannot be undone.`
              : ""
          }
          confirmLabel="Delete"
          cancelLabel="Cancel"
          loading={deleting}
          onCancel={() => {
            if (!deleting) setPendingDelete(null);
          }}
          onConfirm={() => void confirmDelete()}
        />
      </div>
    </AdminGuard>
  );
}
