"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Eye } from "lucide-react";
import { AdminGuard } from "@/components/admin/AdminGuard";
import { useToast } from "@/components/admin/ToastProvider";
import {
  listBookings,
  updateBookingStatus,
  type Booking,
} from "@/lib/booking-api";

const statuses = ["pending", "contacted", "confirmed", "cancelled"] as const;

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

export default function AdminBookingsPage() {
  const toast = useToast();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  const load = async (search = q, statusFilter = status) => {
    setLoading(true);
    setError("");
    try {
      const res = await listBookings({
        q: search || undefined,
        status: statusFilter || undefined,
        per_page: 50,
      });
      setBookings(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load bookings");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load("", "");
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

  return (
    <AdminGuard>
      <div className="space-y-5">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold text-brand-deep">
            Bookings
          </h1>
          <p className="mt-1 text-sm text-muted">Tour booking requests from customers</p>
        </div>

        <form
          className="flex flex-wrap gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            void load(q, status);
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
                  <th className="px-4 py-3 font-semibold">Dates</th>
                  <th className="px-4 py-3 font-semibold">Total</th>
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
                ) : bookings.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-muted">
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
      </div>
    </AdminGuard>
  );
}
