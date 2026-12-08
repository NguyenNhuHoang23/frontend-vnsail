"use client";

import { FormEvent, useEffect, useState } from "react";
import { Loader2, Plus, Trash2, Upload } from "lucide-react";
import { AdminGuard } from "@/components/admin/AdminGuard";
import { useToast } from "@/components/admin/ToastProvider";
import { getMediaUrl, uploadTourImages } from "@/lib/admin-api";
import {
  contactToPayload,
  getAdminContact,
  updateContact,
  type ContactOffice,
  type ContactPayload,
  type PaymentMethod,
} from "@/lib/contact-api";

const inputClass =
  "h-11 w-full rounded-xl border border-[var(--line)] bg-white px-3 outline-none focus:border-accent";

export default function AdminContactPage() {
  const toast = useToast();
  const [form, setForm] = useState<ContactPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingIndex, setUploadingIndex] = useState<number | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await getAdminContact();
        if (!active) return;
        setForm(contactToPayload(res.contact));
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Failed to load contact settings");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const patch = (partial: Partial<ContactPayload>) => {
    setForm((prev) => (prev ? { ...prev, ...partial } : prev));
  };

  const updateOffice = (index: number, next: ContactOffice) => {
    setForm((prev) => {
      if (!prev) return prev;
      const offices = [...prev.offices];
      offices[index] = next;
      return { ...prev, offices };
    });
  };

  const addOffice = () => {
    setForm((prev) =>
      prev
        ? {
            ...prev,
            offices: [
              ...prev.offices,
              { city: "", addresses: [{ line: "", phone: "" }] },
            ],
          }
        : prev,
    );
  };

  const removeOffice = (index: number) => {
    setForm((prev) => {
      if (!prev) return prev;
      const offices = prev.offices.filter((_, i) => i !== index);
      return {
        ...prev,
        offices: offices.length
          ? offices
          : [{ city: "", addresses: [{ line: "", phone: "" }] }],
      };
    });
  };

  const updatePaymentMethod = (index: number, next: PaymentMethod) => {
    setForm((prev) => {
      if (!prev) return prev;
      const payment_methods = [...prev.payment_methods];
      payment_methods[index] = next;
      return { ...prev, payment_methods };
    });
  };

  const addPaymentMethod = () => {
    setForm((prev) =>
      prev
        ? {
            ...prev,
            payment_methods: [...prev.payment_methods, { name: "", image_url: null }],
          }
        : prev,
    );
  };

  const removePaymentMethod = (index: number) => {
    setForm((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        payment_methods: prev.payment_methods.filter((_, i) => i !== index),
      };
    });
  };

  const uploadPaymentImage = async (index: number, files: FileList | null) => {
    if (!files?.[0]) return;
    setUploadingIndex(index);
    try {
      const urls = await uploadTourImages([files[0]], "contact");
      if (urls[0]) {
        setForm((prev) => {
          if (!prev) return prev;
          const payment_methods = [...prev.payment_methods];
          payment_methods[index] = {
            ...payment_methods[index],
            image_url: urls[0],
          };
          return { ...prev, payment_methods };
        });
        toast.success("Payment logo uploaded");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploadingIndex(null);
    }
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form) return;
    setSaving(true);
    setError("");
    try {
      const payload: ContactPayload = {
        ...form,
        phone: form.phone.trim(),
        whatsapp: form.whatsapp.trim(),
        zalo: form.zalo.trim(),
        email: form.email.trim(),
        facebook_url: form.facebook_url.trim(),
        instagram_url: form.instagram_url.trim(),
        tiktok_url: form.tiktok_url.trim(),
        offices: form.offices
          .map((office) => ({
            city: office.city.trim(),
            addresses: office.addresses
              .map((a) => ({
                line: a.line.trim(),
                phone: (a.phone || "").trim() || null,
              }))
              .filter((a) => a.line),
          }))
          .filter((o) => o.city),
        payment_methods: form.payment_methods
          .map((m) => ({
            name: m.name.trim(),
            image_url: (m.image_url || "").trim() || null,
          }))
          .filter((m) => m.name),
      };
      const res = await updateContact(payload);
      setForm(contactToPayload(res.contact));
      toast.success("Contact settings saved");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
      toast.error(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminGuard>
      <div className="space-y-5">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold text-brand-deep">
            Contact Us
          </h1>
          <p className="mt-1 text-sm text-muted">
            Phone, WhatsApp, Zalo, email, offices, payment logos and social links
          </p>
        </div>

        {loading && <p className="text-sm text-muted">Loading contact settings…</p>}
        {error && !form && (
          <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600">
            {error}
          </p>
        )}

        {form && (
          <form onSubmit={onSubmit} className="space-y-5">
            <section className="rounded-2xl border border-[var(--line)] bg-white p-5 shadow-[0_8px_24px_rgba(13,58,77,0.05)]">
              <h2 className="mb-4 text-base font-bold text-brand-deep">Main contacts</h2>
              <div className="grid gap-4 md:grid-cols-2">
                <label className="block text-sm">
                  <span className="mb-1.5 block font-semibold text-brand-deep">Phone</span>
                  <input
                    className={inputClass}
                    value={form.phone}
                    onChange={(e) => patch({ phone: e.target.value })}
                    placeholder="+84 92 678 2368"
                  />
                </label>
                <label className="block text-sm">
                  <span className="mb-1.5 block font-semibold text-brand-deep">WhatsApp</span>
                  <input
                    className={inputClass}
                    value={form.whatsapp}
                    onChange={(e) => patch({ whatsapp: e.target.value })}
                    placeholder="84926782368 or https://wa.me/..."
                  />
                </label>
                <label className="block text-sm">
                  <span className="mb-1.5 block font-semibold text-brand-deep">Zalo</span>
                  <input
                    className={inputClass}
                    value={form.zalo}
                    onChange={(e) => patch({ zalo: e.target.value })}
                    placeholder="84926782368 or https://zalo.me/..."
                  />
                </label>
                <label className="block text-sm">
                  <span className="mb-1.5 block font-semibold text-brand-deep">Email</span>
                  <input
                    type="email"
                    className={inputClass}
                    value={form.email}
                    onChange={(e) => patch({ email: e.target.value })}
                    placeholder="hello@vnsail.tours"
                  />
                </label>
              </div>
            </section>

            <section className="rounded-2xl border border-[var(--line)] bg-white p-5 shadow-[0_8px_24px_rgba(13,58,77,0.05)]">
              <h2 className="mb-4 text-base font-bold text-brand-deep">Social links</h2>
              <div className="grid gap-4 md:grid-cols-1">
                <label className="block text-sm">
                  <span className="mb-1.5 block font-semibold text-brand-deep">Facebook</span>
                  <input
                    className={inputClass}
                    value={form.facebook_url}
                    onChange={(e) => patch({ facebook_url: e.target.value })}
                    placeholder="https://facebook.com/..."
                  />
                </label>
                <label className="block text-sm">
                  <span className="mb-1.5 block font-semibold text-brand-deep">Instagram</span>
                  <input
                    className={inputClass}
                    value={form.instagram_url}
                    onChange={(e) => patch({ instagram_url: e.target.value })}
                    placeholder="https://instagram.com/..."
                  />
                </label>
                <label className="block text-sm">
                  <span className="mb-1.5 block font-semibold text-brand-deep">TikTok</span>
                  <input
                    className={inputClass}
                    value={form.tiktok_url}
                    onChange={(e) => patch({ tiktok_url: e.target.value })}
                    placeholder="https://tiktok.com/..."
                  />
                </label>
              </div>
            </section>

            <section className="rounded-2xl border border-[var(--line)] bg-white p-5 shadow-[0_8px_24px_rgba(13,58,77,0.05)]">
              <div className="mb-4 flex items-center justify-between gap-2">
                <h2 className="text-base font-bold text-brand-deep">Offices</h2>
                <button
                  type="button"
                  onClick={addOffice}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-accent"
                >
                  <Plus className="h-3.5 w-3.5" /> Add office
                </button>
              </div>

              <div className="space-y-5">
                {form.offices.map((office, officeIndex) => (
                  <div
                    key={`office-${officeIndex}`}
                    className="rounded-xl border border-[var(--line)] bg-[#f7fbfc] p-4"
                  >
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <label className="block flex-1 text-sm">
                        <span className="mb-1.5 block font-semibold text-brand-deep">City</span>
                        <input
                          className={inputClass}
                          value={office.city}
                          onChange={(e) =>
                            updateOffice(officeIndex, {
                              ...office,
                              city: e.target.value,
                            })
                          }
                          placeholder="Ha Noi"
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => removeOffice(officeIndex)}
                        className="mt-6 rounded-xl border border-red-200 px-3 py-2 text-red-500"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="space-y-3">
                      {office.addresses.map((address, addressIndex) => (
                        <div key={`addr-${officeIndex}-${addressIndex}`} className="grid gap-2 md:grid-cols-[1fr_180px_auto]">
                          <input
                            className={inputClass}
                            value={address.line}
                            onChange={(e) => {
                              const addresses = [...office.addresses];
                              addresses[addressIndex] = {
                                ...address,
                                line: e.target.value,
                              };
                              updateOffice(officeIndex, { ...office, addresses });
                            }}
                            placeholder="Address line"
                          />
                          <input
                            className={inputClass}
                            value={address.phone || ""}
                            onChange={(e) => {
                              const addresses = [...office.addresses];
                              addresses[addressIndex] = {
                                ...address,
                                phone: e.target.value,
                              };
                              updateOffice(officeIndex, { ...office, addresses });
                            }}
                            placeholder="Phone"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const addresses = office.addresses.filter(
                                (_, i) => i !== addressIndex,
                              );
                              updateOffice(officeIndex, {
                                ...office,
                                addresses: addresses.length
                                  ? addresses
                                  : [{ line: "", phone: "" }],
                              });
                            }}
                            className="rounded-xl border border-red-200 px-3 text-red-500"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={() =>
                          updateOffice(officeIndex, {
                            ...office,
                            addresses: [
                              ...office.addresses,
                              { line: "", phone: "" },
                            ],
                          })
                        }
                        className="inline-flex items-center gap-1 text-xs font-semibold text-accent"
                      >
                        <Plus className="h-3.5 w-3.5" /> Add address
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-2xl border border-[var(--line)] bg-white p-5 shadow-[0_8px_24px_rgba(13,58,77,0.05)]">
              <div className="mb-4 flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold text-brand-deep">Ways You Can Pay</h2>
                  <p className="mt-1 text-xs text-muted">
                    Upload logos shown in the footer. Without an image, the name is shown as text.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={addPaymentMethod}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-accent"
                >
                  <Plus className="h-3.5 w-3.5" /> Add method
                </button>
              </div>

              <div className="space-y-3">
                {form.payment_methods.map((method, index) => {
                  const preview = method.image_url ? getMediaUrl(method.image_url) : "";
                  return (
                    <div
                      key={`pay-${index}`}
                      className="grid items-center gap-3 rounded-xl border border-[var(--line)] bg-[#f7fbfc] p-3 md:grid-cols-[88px_1fr_auto_auto]"
                    >
                      <div className="grid h-14 place-items-center rounded-lg border border-[var(--line)] bg-white px-2">
                        {preview ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={preview}
                            alt={method.name || "Payment logo"}
                            className="max-h-10 max-w-full object-contain"
                          />
                        ) : (
                          <span className="text-[10px] font-semibold text-muted">No image</span>
                        )}
                      </div>
                      <input
                        className={inputClass}
                        value={method.name}
                        onChange={(e) =>
                          updatePaymentMethod(index, {
                            ...method,
                            name: e.target.value,
                          })
                        }
                        placeholder="Payment name (Visa, PayPal…)"
                      />
                      <label className="inline-flex h-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[var(--line)] bg-white px-3 text-xs font-semibold text-brand-deep hover:border-accent">
                        {uploadingIndex === index ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Upload className="h-3.5 w-3.5" />
                        )}
                        {uploadingIndex === index ? "Uploading…" : "Upload"}
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          disabled={uploadingIndex !== null}
                          onChange={(e) => {
                            void uploadPaymentImage(index, e.target.files);
                            e.target.value = "";
                          }}
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => removePaymentMethod(index)}
                        className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-red-200 text-red-500"
                        aria-label="Remove payment method"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>

            {error && (
              <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={saving}
              className="btn-accent inline-flex h-11 items-center gap-2 rounded-xl px-6 text-sm disabled:opacity-70"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {saving ? "Saving…" : "Save contact settings"}
            </button>
          </form>
        )}
      </div>
    </AdminGuard>
  );
}
