"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { getPaymentStatus } from "@/lib/booking-api";

function BookingResultContent() {
  const params = useSearchParams();
  const status = params.get("status") || "";
  const ref = params.get("ref") || "";
  const bookingId = params.get("booking_id");
  const message = params.get("message") || "";

  const [confirmed, setConfirmed] = useState(status === "success");
  const [detailMessage, setDetailMessage] = useState(message);
  const [resolvedBookingId, setResolvedBookingId] = useState(bookingId);

  useEffect(() => {
    if (!ref) return;
    let active = true;
    (async () => {
      try {
        const res = await getPaymentStatus(ref);
        if (!active) return;
        if (res.session?.status === "paid") {
          setConfirmed(true);
          setResolvedBookingId(
            res.session.booking_id ? String(res.session.booking_id) : bookingId,
          );
          setDetailMessage("Payment successful. Your booking has been created.");
        } else if (res.session?.status === "failed") {
          setConfirmed(false);
          setDetailMessage(
            res.session.vpc_message || message || "Payment was not successful.",
          );
        }
      } catch {
        // Keep query-string status if status API fails
      }
    })();
    return () => {
      active = false;
    };
  }, [ref, bookingId, message]);

  const success = confirmed;

  return (
    <main className="mx-auto flex min-h-[60vh] w-full max-w-3xl flex-col items-center justify-center px-4 py-16 text-center">
      {success ? (
        <CheckCircle2 className="mb-4 h-14 w-14 text-emerald-600" />
      ) : (
        <XCircle className="mb-4 h-14 w-14 text-red-500" />
      )}
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold text-brand-deep">
        {success ? "Payment successful" : "Payment failed"}
      </h1>
      <p className="mt-3 max-w-xl text-sm text-muted">
        {detailMessage ||
          (success
            ? "Your booking has been created after successful OnePay payment."
            : "We could not confirm your payment. No booking was created.")}
      </p>

      <dl className="mt-8 w-full max-w-md space-y-3 rounded-2xl border border-[var(--line)] bg-white p-5 text-left text-sm">
        {ref ? (
          <div className="flex justify-between gap-3">
            <dt className="text-muted">Payment ref</dt>
            <dd className="font-semibold text-brand-deep">{ref}</dd>
          </div>
        ) : null}
        {success && resolvedBookingId ? (
          <div className="flex justify-between gap-3">
            <dt className="text-muted">Booking ID</dt>
            <dd className="font-semibold text-brand-deep">#{resolvedBookingId}</dd>
          </div>
        ) : null}
      </dl>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/cruise-tours"
          className="inline-flex h-11 items-center justify-center rounded-full bg-accent px-6 text-sm font-semibold text-white"
        >
          Browse more tours
        </Link>
        <Link
          href="/"
          className="inline-flex h-11 items-center justify-center rounded-full border border-[var(--line)] bg-white px-6 text-sm font-semibold text-brand-deep"
        >
          Back to home
        </Link>
      </div>
    </main>
  );
}

export default function BookingResultPage() {
  return (
    <>
      <Header />
      <Suspense
        fallback={
          <main className="mx-auto flex min-h-[60vh] max-w-3xl items-center justify-center px-4 py-16 text-sm text-muted">
            Loading payment result…
          </main>
        }
      >
        <BookingResultContent />
      </Suspense>
      <Footer />
    </>
  );
}
