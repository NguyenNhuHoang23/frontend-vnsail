"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Eye, Trash2 } from "lucide-react";
import { AdminGuard } from "@/components/admin/AdminGuard";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { useToast } from "@/components/admin/ToastProvider";
import {
  deleteAllBookings,
  deleteBookings,
  listBookings,
  updateBookingStatus,
  type Booking,
} from "@/lib/booking-api";

const statuses = ["pending", "contacted", "confirmed", "cancelled"] as const;
const PAGE_SIZE = 20;

function statusClass(status: string) {
  switch (status) {
    case "confirmed":
      return "bg-emerald-50 text-emerald-700";
    case "contacted":
      return "bg-sky-50 text-sky-700";
    case "cancelled":
      return "bg-red-50 text-red-600";
    default:
      return "bg-amber-50 text-amber-700";
  }
}

type ConfirmAction = "page" | "all" | null;

export default function AdminBookingsPage() {
  const toast = useToast();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [confirmAction, setConfirmAction] = useState<ConfirmAction>(null);
  const [deleting, setDeleting] = useState(false);

  const load = async (
    search = q,
    statusFilter = status,
    pageNumber = page,
  ) => {
    setLoading(true);
    setError("");
    try {
      const res = await listBookings({
        q: search || undefined,
        status: statusFilter || undefined,
        page: pageNumber,
        per_page: PAGE_SIZE,
      });
      setBookings(res.data);
      setLastPage(Math.max(1, res.last_page));
      setTotal(res.total);
      setPage(res.current_page);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load bookings");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load("", "", 1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onStatusChange = async (booking: Booking, next: string) => {
    setUpdatingId(booking.id);
    try {
      const res = await updateBookingStatus(booking.id, next);
      setBookings((prev) =>
        prev.map((item) => (item.id === booking.id ? res.booking : item)),
      );
      toast.success("Status updated");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Update failed");
    } finally {
      setUpdatingId(null);
    }
  };

  const onConfirmDelete = async () => {
    if (!confirmAction) return;
    setDeleting(true);
    try {
      if (confirmAction === "page") {
        const ids = bookings.map((item) => item.id);
        if (!ids.length) {
          toast.error("No bookings on this page");
          return;
        }
        const res = await deleteBookings(ids);
        toast.success(`Deleted ${res.deleted} booking(s) on this page`);
      } else {
        const res = await deleteAllBookings();
        toast.success(`Deleted ${res.deleted} booking(s)`);
      }
      const nextPage = confirmAction === "all" ? 1 : page;
      setConfirmAction(null);
      const res = await listBookings({
        q: q || undefined,
        status: status || undefined,
        page: nextPage,
        per_page: PAGE_SIZE,
      });
      if (confirmAction !== "all" && res.data.length === 0 && nextPage > 1) {
        await load(q, status, nextPage - 1);
      } else {
        setBookings(res.data);
        setLastPage(Math.max(1, res.last_page));
        setTotal(res.total);
        setPage(res.current_page);
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Delete failed");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AdminGuard>
      <div className="space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold text-brand-deep">
              Bookings
            </h1>
            <p className="mt-1 text-sm text-muted">
              Tour booking requests from customers · {total} total
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={loading || bookings.length === 0 || deleting}
              onClick={() => setConfirmAction("page")}
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-red-200 bg-white px-4 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
            >
              <Trash2 className="h-4 w-4" />
              Delete page
            </button>
            <button
              type="button"
              disabled={loading || total === 0 || deleting}
              onClick={() => setConfirmAction("all")}
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-red-500 px-4 text-sm font-semibold text-white transition hover:bg-red-600 disabled:opacity-50"
            >
              <Trash2 className="h-4 w-4" />
              Delete all
            </button>
          </div>
        </div>

        <form
          className="flex flex-wrap gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            void load(q, status, 1);
          }}
        >
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search name, email, phone, tour…"
            className="h-10 min-w-[240px] flex-1 rounded-xl border border-[var(--line)] bg-white px-3 outline-none focus:border-accent"
          />
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="h-10 rounded-xl border border-[var(--line)] bg-white px-3 text-sm outline-none focus:border-accent"
          >
            <option value="">All statuses</option>
            {statuses.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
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
                  <th className="px-4 py-3 font-semibold">Customer</th>
                  <th className="px-4 py-3 font-semibold">Tour</th>
                  <th className="px-4 py-3 font-semibold">Type</th>
                  <th className="px-4 py-3 font-semibold">Dates</th>
                  <th className="px-4 py-3 font-semibold">Total</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-muted">
                      Loading…
                    </td>
                  </tr>
                ) : bookings.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-muted">
                      No bookings found
                    </td>
                  </tr>
                ) : (
                  bookings.map((booking) => (
                    <tr key={booking.id} className="border-t border-[var(--line)]">
                      <td className="px-4 py-3">
                        <p className="font-semibold text-brand-deep">{booking.name}</p>
                        <p className="text-xs text-muted">{booking.email}</p>
                        <p className="text-xs text-muted">{booking.phone}</p>
                        <p className="mt-1 text-xs text-muted">
                          {booking.pax_label ||
                            `${booking.adults}A ${booking.children}C ${booking.infants}I`}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-brand-deep">
                          {booking.tour_name || "—"}
                        </p>
                        <p className="text-xs text-muted">
                          {booking.tour_option || ""}{" "}
                          {booking.tour_slug ? `· /${booking.tour_slug}` : ""}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold uppercase ${
                            booking.type === "check"
                              ? "bg-sky-50 text-sky-700"
                              : "bg-emerald-50 text-emerald-700"
                          }`}
                        >
                          {booking.type === "check" ? "check" : "booking"}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-muted">
                        <p>{booking.departure_date || "—"}</p>
                        <p className="text-xs">→ {booking.end_date || "—"}</p>
                      </td>
                      <td className="px-4 py-3 font-semibold text-accent">
                        {booking.total_price != null ? `$${booking.total_price}` : "—"}
                      </td>
                      <td className="px-4 py-3">
                        <select
                          value={booking.status}
                          disabled={updatingId === booking.id}
                          onChange={(e) => void onStatusChange(booking, e.target.value)}
                          className={`h-9 rounded-lg border border-[var(--line)] px-2 text-xs font-semibold capitalize ${statusClass(booking.status)}`}
                        >
                          {statuses.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-3">
                        <Link
                          href={`/admin/bookings/${booking.id}`}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--line)] text-brand-deep hover:border-accent hover:text-accent"
                          aria-label="View booking"
                        >
                          <Eye className="h-4 w-4" />
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {lastPage > 1 && (
          <nav className="flex flex-wrap items-center justify-center gap-2" aria-label="Pagination">
            <button
              type="button"
              disabled={page <= 1 || loading}
              onClick={() => void load(q, status, page - 1)}
              className="rounded-full border border-[var(--line)] px-3 py-1.5 text-sm font-semibold text-brand-deep disabled:opacity-40"
            >
              Prev
            </button>
            {Array.from({ length: lastPage }, (_, i) => i + 1).map((n) => (
              <button
                key={n}
                type="button"
                disabled={loading}
                onClick={() => void load(q, status, n)}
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
              disabled={page >= lastPage || loading}
              onClick={() => void load(q, status, page + 1)}
              className="rounded-full border border-[var(--line)] px-3 py-1.5 text-sm font-semibold text-brand-deep disabled:opacity-40"
            >
              Next
            </button>
          </nav>
        )}

        <ConfirmDialog
          open={confirmAction !== null}
          title={confirmAction === "all" ? "Delete all bookings?" : "Delete this page?"}
          description={
            confirmAction === "all"
              ? `This will permanently delete all ${total} booking(s). This action cannot be undone.`
              : `This will permanently delete ${bookings.length} booking(s) on the current page. This action cannot be undone.`
          }
          confirmLabel={confirmAction === "all" ? "Delete all" : "Delete page"}
          loading={deleting}
          onCancel={() => {
            if (!deleting) setConfirmAction(null);
          }}
          onConfirm={() => void onConfirmDelete()}
        />
      </div>
    </AdminGuard>
  );
}
