"use client";

import { FormEvent, useEffect, useId, useState } from "react";
import { Loader2, Mail, X } from "lucide-react";
import { createContactSubmission } from "@/lib/contact-submissions-api";

type Props = {
  open: boolean;
  onClose: () => void;
};

export function ContactModal({ open, onClose }: Props) {
  const titleId = useId();
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) {
      setSubmitted(false);
      setSubmitting(false);
      setError("");
      return;
    }
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting) return;
    const form = e.currentTarget;
    const data = new FormData(form);
    setSubmitting(true);
    setError("");
    try {
      await createContactSubmission({
        name: String(data.get("name") || "").trim() || undefined,
        email: String(data.get("email") || "").trim(),
        phone: String(data.get("phone") || "").trim(),
        message: String(data.get("message") || "").trim() || undefined,
        source: "modal",
        website: String(data.get("website") || ""),
      });
      setSubmitted(true);
      form.reset();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Submit failed");
    } finally {
      setSubmitting(false);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <button
        type="button"
        className="absolute inset-0 bg-black/45"
        aria-label="Close contact form"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative w-[min(560px,100%)] rounded-xl bg-white p-6 shadow-[0_24px_64px_rgba(13,58,77,0.22)] sm:p-8"
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 grid h-8 w-8 place-items-center rounded-full text-[#8aa0ab] transition hover:bg-[#f3f5f6] hover:text-brand-deep"
          aria-label="Close"
        >
          <X className="h-5 w-5" strokeWidth={2} />
        </button>

        <h2 id={titleId} className="pr-8 text-2xl font-bold text-accent sm:text-[28px]">
          Contact us
        </h2>
        <p className="mt-2 text-sm font-bold tracking-wide text-[#1c2b33] uppercase">
          How may I help you ?
        </p>

        {submitted ? (
          <div className="mt-8 rounded-xl bg-accent/10 px-4 py-6 text-center">
            <p className="text-base font-semibold text-brand-deep">Thank you!</p>
            <p className="mt-2 text-sm text-muted">
              We received your message and will get back to you soon.
            </p>
            <button type="button" onClick={onClose} className="btn-accent mt-5 px-5 py-2.5 text-sm">
              Close
            </button>
          </div>
        ) : (
          <form className="mt-6 space-y-3" onSubmit={(e) => void onSubmit(e)}>
            <input
              name="website"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              className="absolute -left-[9999px] h-0 w-0 opacity-0"
            />
            <input
              name="name"
              required
              placeholder="Name *"
              className="h-11 w-full rounded-md border border-[#d7dee2] bg-white px-3 text-sm text-brand-deep outline-none placeholder:text-[#8aa0ab] focus:border-accent"
            />
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                name="email"
                type="email"
                required
                placeholder="Email *"
                className="h-11 w-full rounded-md border border-[#d7dee2] bg-white px-3 text-sm text-brand-deep outline-none placeholder:text-[#8aa0ab] focus:border-accent"
              />
              <input
                name="phone"
                type="tel"
                required
                placeholder="Phone *"
                className="h-11 w-full rounded-md border border-[#d7dee2] bg-white px-3 text-sm text-brand-deep outline-none placeholder:text-[#8aa0ab] focus:border-accent"
              />
            </div>
            <textarea
              name="message"
              rows={5}
              placeholder="Message"
              className="w-full resize-y rounded-md border border-[#d7dee2] bg-white px-3 py-2.5 text-sm text-brand-deep outline-none placeholder:text-[#8aa0ab] focus:border-accent"
            />
            {error ? (
              <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600">
                {error}
              </p>
            ) : null}
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-md bg-accent px-5 py-2.5 text-sm font-bold tracking-wide text-white uppercase transition hover:bg-accent-hover disabled:opacity-70"
            >
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {submitting ? "Sending…" : "Submit"}
              {!submitting ? <Mail className="h-4 w-4" strokeWidth={2.2} /> : null}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
