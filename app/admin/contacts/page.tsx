"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Eye } from "lucide-react";
import { AdminGuard } from "@/components/admin/AdminGuard";
import { useToast } from "@/components/admin/ToastProvider";
import {
  listContactSubmissions,
  updateContactSubmissionStatus,
  type ContactSubmission,
} from "@/lib/contact-submissions-api";

const statuses = ["new", "read", "replied", "archived"] as const;

function statusClass(status: string) {
  switch (status) {
    case "replied":
      return "bg-emerald-50 text-emerald-700";
    case "read":
      return "bg-sky-50 text-sky-700";
    case "archived":
      return "bg-slate-100 text-slate-600";
    default:
      return "bg-amber-50 text-amber-700";
  }
}

export default function AdminContactsPage() {
  const toast = useToast();
  const [items, setItems] = useState<ContactSubmission[]>([]);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  const load = async (search = q, statusFilter = status) => {
    setLoading(true);
    setError("");
    try {
      const res = await listContactSubmissions({
        q: search || undefined,
        status: statusFilter || undefined,
        per_page: 50,
      });
      setItems(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load contacts");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load("", "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onStatusChange = async (item: ContactSubmission, next: string) => {
    setUpdatingId(item.id);
    try {
      const res = await updateContactSubmissionStatus(item.id, next);
      setItems((prev) => prev.map((row) => (row.id === item.id ? res.contact : row)));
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
            Contacts
          </h1>
          <p className="mt-1 text-sm text-muted">
            Contact form submissions from website visitors
          </p>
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
            placeholder="Search name, email, phone, message…"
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
                  <th className="px-4 py-3 font-semibold">Contact</th>
                  <th className="px-4 py-3 font-semibold">Message</th>
                  <th className="px-4 py-3 font-semibold">Source</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-muted">
                      Loading…
                    </td>
                  </tr>
                ) : items.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-muted">
                      No contacts found
                    </td>
                  </tr>
                ) : (
                  items.map((item) => (
                    <tr key={item.id} className="border-t border-[var(--line)]">
                      <td className="px-4 py-3">
                        <p className="font-semibold text-brand-deep">
                          {item.name || "—"}
                        </p>
                        <p className="text-xs text-muted">{item.email}</p>
                        <p className="text-xs text-muted">{item.phone}</p>
                        <p className="mt-1 text-[11px] text-muted">
                          {item.created_at
                            ? new Date(item.created_at).toLocaleString()
                            : ""}
                        </p>
                      </td>
                      <td className="max-w-[320px] px-4 py-3 text-muted">
                        <p className="line-clamp-3">{item.message || "—"}</p>
                      </td>
                      <td className="px-4 py-3 text-muted capitalize">{item.source}</td>
                      <td className="px-4 py-3">
                        <select
                          value={item.status}
                          disabled={updatingId === item.id}
                          onChange={(e) => void onStatusChange(item, e.target.value)}
                          className={`h-9 rounded-lg border border-[var(--line)] px-2 text-xs font-semibold capitalize ${statusClass(item.status)}`}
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
                          href={`/admin/contacts/${item.id}`}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--line)] text-brand-deep hover:border-accent hover:text-accent"
                          aria-label="View contact"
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
