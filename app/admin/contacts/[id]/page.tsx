"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { AdminGuard } from "@/components/admin/AdminGuard";
import { useToast } from "@/components/admin/ToastProvider";
import {
  getContactSubmission,
  updateContactSubmissionStatus,
  type ContactSubmission,
} from "@/lib/contact-submissions-api";

const statuses = ["new", "read", "replied", "archived"] as const;

export default function AdminContactDetailPage() {
  const params = useParams<{ id: string }>();
  const toast = useToast();
  const [item, setItem] = useState<ContactSubmission | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await getContactSubmission(Number(params.id));
        if (!active) return;
        setItem(res.contact);
        if (res.contact.status === "new") {
          const updated = await updateContactSubmissionStatus(res.contact.id, "read");
          if (active) setItem(updated.contact);
        }
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Failed to load contact");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [params.id]);

  const onStatus = async (status: string) => {
    if (!item) return;
    setSaving(true);
    try {
      const res = await updateContactSubmissionStatus(item.id, status);
      setItem(res.contact);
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
          href="/admin/contacts"
          className="inline-flex items-center gap-2 text-sm font-semibold text-muted hover:text-accent"
        >
          <ArrowLeft className="h-4 w-4" /> Back to contacts
        </Link>

        {loading ? (
          <p className="text-sm text-muted">Loading…</p>
        ) : error || !item ? (
          <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600">
            {error || "Not found"}
          </p>
        ) : (
          <>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold text-brand-deep">
                  Contact #{item.id}
                </h1>
                <p className="mt-1 text-sm text-muted">
                  {item.created_at ? new Date(item.created_at).toLocaleString() : ""}
                  {item.source ? ` · ${item.source}` : ""}
                </p>
              </div>
              <select
                value={item.status}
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

            <section className="rounded-2xl border border-[var(--line)] bg-white p-5">
              <dl className="grid gap-4 sm:grid-cols-2">
                <div>
                  <dt className="text-xs font-semibold tracking-wide text-muted uppercase">
                    Name
                  </dt>
                  <dd className="mt-1 font-semibold text-brand-deep">{item.name || "—"}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold tracking-wide text-muted uppercase">
                    Email
                  </dt>
                  <dd className="mt-1">
                    <a href={`mailto:${item.email}`} className="text-accent hover:underline">
                      {item.email}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold tracking-wide text-muted uppercase">
                    Phone
                  </dt>
                  <dd className="mt-1">
                    <a href={`tel:${item.phone}`} className="text-accent hover:underline">
                      {item.phone}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold tracking-wide text-muted uppercase">
                    Source
                  </dt>
                  <dd className="mt-1 capitalize">{item.source}</dd>
                </div>
              </dl>
              <div className="mt-5 border-t border-[var(--line)] pt-4">
                <p className="text-xs font-semibold tracking-wide text-muted uppercase">
                  Message
                </p>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-brand-deep">
                  {item.message || "—"}
                </p>
              </div>
            </section>
          </>
        )}
      </div>
    </AdminGuard>
  );
}
