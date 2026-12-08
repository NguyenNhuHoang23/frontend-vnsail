"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { AdminGuard } from "@/components/admin/AdminGuard";
import { useToast } from "@/components/admin/ToastProvider";
import {
  getBooking,
  updateBookingStatus,
  type Booking,
} from "@/lib/booking-api";

const statuses = ["pending", "contacted", "confirmed", "cancelled"] as const;

export default function AdminBookingDetailPage() {
  const params = useParams<{ id: string }>();
  const toast = useToast();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await getBooking(Number(params.id));
        if (!active) return;
        setBooking(res.booking);
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Failed to load booking");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [params.id]);

  const onStatus = async (status: string) => {
    if (!booking) return;
    setSaving(true);
    try {
      const res = await updateBookingStatus(booking.id, status);
      setBooking(res.booking);
      toast.success("Status updated");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Update failed");
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminGuard>
      <div className="space-y-5">
        <Link
          href="/admin/bookings"
          className="inline-flex items-center gap-2 text-sm font-semibold text-muted hover:text-accent"
        >
          <ArrowLeft className="h-4 w-4" /> Back to bookings
        </Link>

        {loading ? (
          <p className="text-sm text-muted">Loading…</p>
        ) : error || !booking ? (
          <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600">
            {error || "Not found"}
          </p>
        ) : (
          <>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold text-brand-deep">
                  Booking #{booking.id}
                </h1>
                <p className="mt-1 text-sm text-muted">
                  {booking.created_at
                    ? new Date(booking.created_at).toLocaleString()
                    : ""}
                </p>
              </div>
              <select
                value={booking.status}
                disabled={saving}
                onChange={(e) => void onStatus(e.target.value)}
                className="h-10 rounded-xl border border-[var(--line)] bg-white px-3 text-sm font-semibold capitalize"
              >
                {statuses.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
              <section className="rounded-2xl border border-[var(--line)] bg-white p-5">
                <h2 className="mb-3 text-base font-bold text-brand-deep">Customer</h2>
                <dl className="space-y-2 text-sm">
                  <div>
                    <dt className="text-muted">Name</dt>
                    <dd className="font-semibold text-brand-deep">{booking.name}</dd>
                  </div>
                  <div>
                    <dt className="text-muted">Email</dt>
                    <dd>{booking.email}</dd>
                  </div>
                  <div>
                    <dt className="text-muted">Phone</dt>
                    <dd>{booking.phone}</dd>
                  </div>
                  <div>
                    <dt className="text-muted">Pax</dt>
                    <dd>
                      {booking.pax_label ||
                        `${booking.adults} adults, ${booking.children} children, ${booking.infants} infants`}
                    </dd>
                  </div>
                </dl>
              </section>

              <section className="rounded-2xl border border-[var(--line)] bg-white p-5">
                <h2 className="mb-3 text-base font-bold text-brand-deep">Tour</h2>
                <dl className="space-y-2 text-sm">
                  <div>
                    <dt className="text-muted">Name</dt>
                    <dd className="font-semibold text-brand-deep">
                      {booking.tour_name || "—"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-muted">Option</dt>
                    <dd>{booking.tour_option || "—"}</dd>
                  </div>
                  <div>
                    <dt className="text-muted">Total</dt>
                    <dd className="font-semibold text-accent">
                      {booking.total_price != null ? `$${booking.total_price}` : "—"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-muted">Type</dt>
                    <dd>
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold uppercase ${
                          booking.type === "check"
                            ? "bg-sky-50 text-sky-700"
                            : "bg-emerald-50 text-emerald-700"
                        }`}
                      >
                        {booking.type === "check" ? "check" : "booking"}
                      </span>
                    </dd>
                  </div>
                  <div>
                    <dt className="text-muted">Payment</dt>
                    <dd className="capitalize">
                      {booking.payment_method || "—"}
                      {booking.paid_amount_vnd != null
                        ? ` · ${booking.paid_amount_vnd.toLocaleString("vi-VN")} VND`
                        : ""}
                    </dd>
                  </div>
                  {booking.payment_ref ? (
                    <div>
                      <dt className="text-muted">Payment ref</dt>
                      <dd className="break-all font-mono text-xs">{booking.payment_ref}</dd>
                    </div>
                  ) : null}
                  {booking.payment_txn_no ? (
                    <div>
                      <dt className="text-muted">Txn no</dt>
                      <dd className="font-mono text-xs">{booking.payment_txn_no}</dd>
                    </div>
                  ) : null}
                  {booking.paid_at ? (
                    <div>
                      <dt className="text-muted">Paid at</dt>
                      <dd>{new Date(booking.paid_at).toLocaleString()}</dd>
                    </div>
                  ) : null}
                </dl>
                <div className="mt-4 space-y-2">
                  <p className="text-sm font-semibold text-brand-deep">Rooms</p>
                  {(booking.rooms || []).length === 0 ? (
                    <p className="text-sm text-muted">No rooms selected</p>
                  ) : (
                    (booking.rooms || []).map((room, i) => (
                      <div
                        key={`${room.id}-${i}`}
                        className="flex justify-between rounded-lg bg-[#f7fbfc] px-3 py-2 text-sm"
                      >
                        <span>
                          {room.qty}× {room.name}
                        </span>
                        <span className="font-semibold text-accent">
                          {room.price != null ? `$${room.price * room.qty}` : ""}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </section>

              <section className="rounded-2xl border border-[var(--line)] bg-white p-5">
                <h2 className="mb-3 text-base font-bold text-brand-deep">Pickup</h2>
                <dl className="space-y-2 text-sm">
                  <div>
                    <dt className="text-muted">Location</dt>
                    <dd>{booking.pickup}</dd>
                  </div>
                  <div>
                    <dt className="text-muted">Date</dt>
                    <dd>{booking.departure_date}</dd>
                  </div>
                  <div>
                    <dt className="text-muted">Bus / time</dt>
                    <dd>{booking.pickup_bus}</dd>
                  </div>
                  <div>
                    <dt className="text-muted">Address</dt>
                    <dd>{booking.pickup_address}</dd>
                  </div>
                </dl>
              </section>

              <section className="rounded-2xl border border-[var(--line)] bg-white p-5">
                <h2 className="mb-3 text-base font-bold text-brand-deep">Dropoff</h2>
                <dl className="space-y-2 text-sm">
                  <div>
                    <dt className="text-muted">Location</dt>
                    <dd>{booking.dropoff}</dd>
                  </div>
                  <div>
                    <dt className="text-muted">Date</dt>
                    <dd>{booking.end_date}</dd>
                  </div>
                  <div>
                    <dt className="text-muted">Bus / time</dt>
                    <dd>{booking.dropoff_bus}</dd>
                  </div>
                  <div>
                    <dt className="text-muted">Address</dt>
                    <dd>{booking.dropoff_address}</dd>
                  </div>
                </dl>
              </section>

              {booking.messenger ? (
                <section className="rounded-2xl border border-[var(--line)] bg-white p-5 lg:col-span-2">
                  <h2 className="mb-3 text-base font-bold text-brand-deep">Messenger</h2>
                  <p className="whitespace-pre-wrap text-sm text-muted">{booking.messenger}</p>
                </section>
              ) : null}
            </div>
          </>
        )}
      </div>
    </AdminGuard>
  );
}
