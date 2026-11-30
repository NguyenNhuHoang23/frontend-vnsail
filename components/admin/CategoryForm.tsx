"use client";

import { FormEvent, useRef, useState } from "react";
import { ImagePlus, Trash2, Upload } from "lucide-react";
import { useToast } from "@/components/admin/ToastProvider";
import { uploadTourImages } from "@/lib/admin-api";
import {
  categoryImageUrl,
  type CategoryPayload,
} from "@/lib/categories-api";

type Props = {
  initial: CategoryPayload;
  submitLabel: string;
  onSubmit: (payload: CategoryPayload) => Promise<void>;
};

const inputClass =
  "h-11 w-full rounded-xl border border-[var(--line)] bg-white px-3 outline-none focus:border-accent";
const areaClass =
  "w-full rounded-xl border border-[var(--line)] bg-white px-3 py-2.5 outline-none focus:border-accent";

export function CategoryForm({ initial, submitLabel, onSubmit }: Props) {
  const toast = useToast();
  const [form, setForm] = useState<CategoryPayload>(initial);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const imageInputRef = useRef<HTMLInputElement>(null);

  const set = <K extends keyof CategoryPayload>(key: K, value: CategoryPayload[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const onUpload = async (files: FileList | null) => {
    if (!files?.[0]) return;
    setUploading(true);
    setError("");
    try {
      const urls = await uploadTourImages([files[0]], "categories");
      if (urls[0]) {
        set("image", urls[0]);
        toast.success("Image uploaded");
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Upload failed";
      setError(message);
      toast.error(message);
    } finally {
      setUploading(false);
      if (imageInputRef.current) imageInputRef.current.value = "";
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await onSubmit({
        ...form,
        title: form.title.trim(),
        slug: form.slug.trim(),
        description: form.description.trim(),
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Save failed";
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <section className="rounded-2xl border border-[var(--line)] bg-white p-5 shadow-[0_8px_24px_rgba(13,58,77,0.05)]">
        <h2 className="mb-4 text-base font-bold text-brand-deep">Category info</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <label className="block text-sm">
            <span className="mb-1.5 block font-semibold text-brand-deep">Title *</span>
            <input
              required
              className={inputClass}
              value={form.title}
              onChange={(e) => set("title", e.target.value)}
              placeholder="Family"
            />
          </label>
          <label className="block text-sm">
            <span className="mb-1.5 block font-semibold text-brand-deep">Slug</span>
            <input
              className={inputClass}
              value={form.slug}
              onChange={(e) => set("slug", e.target.value)}
              placeholder="auto from title if empty"
            />
          </label>
          <label className="block text-sm">
            <span className="mb-1.5 block font-semibold text-brand-deep">Sort order</span>
            <input
              type="number"
              min={0}
              className={inputClass}
              value={form.sort_order}
              onChange={(e) => set("sort_order", Number(e.target.value))}
            />
          </label>
          <label className="flex items-center gap-2 text-sm font-semibold text-brand-deep md:pt-7">
            <input
              type="checkbox"
              checked={form.is_active}
              onChange={(e) => set("is_active", e.target.checked)}
              className="h-4 w-4 accent-[var(--accent)]"
            />
            Active
          </label>
          <label className="block text-sm md:col-span-2">
            <span className="mb-1.5 block font-semibold text-brand-deep">Description</span>
            <textarea
              rows={4}
              className={areaClass}
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
              placeholder="Short description for this cruise type"
            />
          </label>
        </div>
      </section>

      <section className="rounded-2xl border border-[var(--line)] bg-white p-5 shadow-[0_8px_24px_rgba(13,58,77,0.05)]">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="text-base font-bold text-brand-deep">Image</h2>
          <button
            type="button"
            disabled={uploading}
            onClick={() => imageInputRef.current?.click()}
            className="inline-flex items-center gap-1 text-xs font-semibold text-accent disabled:opacity-60"
          >
            <Upload className="h-3.5 w-3.5" />
            {uploading ? "Uploading…" : "Upload"}
          </button>
          <input
            ref={imageInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            className="hidden"
            onChange={(e) => void onUpload(e.target.files)}
          />
        </div>

        {form.image ? (
          <div className="relative h-40 w-full max-w-xs overflow-hidden rounded-xl border border-[var(--line)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={categoryImageUrl(form.image)}
              alt={form.title || "Category"}
              className="h-full w-full object-cover"
            />
            <button
              type="button"
              onClick={() => set("image", null)}
              className="absolute top-2 right-2 rounded-md bg-white/95 p-1.5 text-red-500 shadow"
              aria-label="Remove image"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            disabled={uploading}
            onClick={() => imageInputRef.current?.click()}
            className="flex h-40 w-full max-w-xs flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-[var(--line)] bg-[#f7fbfc] text-xs text-muted hover:border-accent hover:text-accent"
          >
            <ImagePlus className="h-5 w-5" />
            {uploading ? "Uploading…" : "Add category image"}
          </button>
        )}
      </section>

      {error && (
        <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-600">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="btn-accent h-11 rounded-xl px-6 text-sm disabled:opacity-70"
      >
        {loading ? "Saving…" : submitLabel}
      </button>
    </form>
  );
}
