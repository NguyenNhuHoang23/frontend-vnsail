"use client";

import { FormEvent, useRef, useState } from "react";
import { ImagePlus, Loader2, Upload } from "lucide-react";
import { RichTextEditor } from "@/components/admin/RichTextEditor";
import { useToast } from "@/components/admin/ToastProvider";
import {
  NEWS_CATEGORIES,
  newsImageUrl,
  uploadNewsImages,
  type NewsPayload,
} from "@/lib/news-api";

type Props = {
  initial: NewsPayload;
  submitLabel: string;
  onSubmit: (payload: NewsPayload) => Promise<void>;
};

const fieldClass =
  "w-full rounded-xl border border-[var(--line)] bg-[#f7fbfc] px-3 py-2.5 text-sm outline-none focus:border-accent";

export function NewsForm({ initial, submitLabel, onSubmit }: Props) {
  const toast = useToast();
  const [form, setForm] = useState<NewsPayload>(initial);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const coverRef = useRef<HTMLInputElement>(null);

  const patch = (partial: Partial<NewsPayload>) => {
    setForm((prev) => ({ ...prev, ...partial }));
  };

  const onUploadCover = async (files: FileList | null) => {
    if (!files?.[0]) return;
    setUploading(true);
    setError("");
    try {
      const urls = await uploadNewsImages([files[0]]);
      if (urls[0]) {
        patch({ cover_image: urls[0] });
        toast.success("Cover uploaded");
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Upload failed";
      setError(message);
      toast.error(message);
    } finally {
      setUploading(false);
      if (coverRef.current) coverRef.current.value = "";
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
        excerpt: form.excerpt.trim(),
        content: form.content,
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
      <div className="flex flex-wrap items-center justify-end gap-2">
        <button
          type="submit"
          disabled={loading}
          className="btn-accent inline-flex h-10 items-center gap-2 rounded-full px-5 text-sm disabled:opacity-70"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          {loading ? "Saving…" : submitLabel}
        </button>
      </div>

      {error && (
        <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
          {error}
        </p>
      )}

      <div className="grid gap-5 lg:grid-cols-[1fr_280px]">
        <div className="space-y-4 rounded-2xl border border-[var(--line)] bg-white p-4 shadow-[0_8px_24px_rgba(13,58,77,0.05)] sm:p-5">
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold tracking-wide text-muted uppercase">
              Title
            </span>
            <input
              value={form.title}
              onChange={(e) => patch({ title: e.target.value })}
              required
              className={fieldClass}
              placeholder="News title"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold tracking-wide text-muted uppercase">
              Excerpt
            </span>
            <textarea
              value={form.excerpt}
              onChange={(e) => patch({ excerpt: e.target.value })}
              rows={3}
              className={fieldClass}
              placeholder="Short summary for list cards"
            />
          </label>

          <div className="space-y-1.5">
            <span className="text-xs font-semibold tracking-wide text-muted uppercase">
              Content
            </span>
            <RichTextEditor
              value={form.content}
              onChange={(html) => patch({ content: html })}
              disabled={loading}
            />
          </div>
        </div>

        <aside className="space-y-4">
          <div className="space-y-3 rounded-2xl border border-[var(--line)] bg-white p-4 shadow-[0_8px_24px_rgba(13,58,77,0.05)]">
            <p className="text-xs font-semibold tracking-wide text-muted uppercase">
              Cover image
            </p>
            {form.cover_image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={newsImageUrl(form.cover_image)}
                alt=""
                className="aspect-[16/10] w-full rounded-xl object-cover"
              />
            ) : (
              <div className="flex aspect-[16/10] items-center justify-center rounded-xl border border-dashed border-[var(--line)] bg-[#f7fbfc] text-muted">
                <ImagePlus className="h-6 w-6" />
              </div>
            )}
            <button
              type="button"
              disabled={uploading}
              onClick={() => coverRef.current?.click()}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--line)] bg-[#f7fbfc] px-3 py-2 text-sm font-semibold text-brand-deep hover:border-accent hover:text-accent disabled:opacity-60"
            >
              {uploading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Upload className="h-4 w-4" />
              )}
              {uploading ? "Uploading…" : "Upload cover"}
            </button>
            {form.cover_image ? (
              <button
                type="button"
                onClick={() => patch({ cover_image: null })}
                className="w-full text-xs font-semibold text-red-500 hover:underline"
              >
                Remove cover
              </button>
            ) : null}
            <input
              ref={coverRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => void onUploadCover(e.target.files)}
            />
          </div>

          <div className="space-y-3 rounded-2xl border border-[var(--line)] bg-white p-4 shadow-[0_8px_24px_rgba(13,58,77,0.05)]">
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold tracking-wide text-muted uppercase">
                Slug
              </span>
              <input
                value={form.slug}
                onChange={(e) => patch({ slug: e.target.value })}
                className={fieldClass}
                placeholder="auto from title"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold tracking-wide text-muted uppercase">
                Category
              </span>
              <select
                value={form.category}
                onChange={(e) => patch({ category: e.target.value })}
                className={fieldClass}
              >
                {NEWS_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold tracking-wide text-muted uppercase">
                Sort order
              </span>
              <input
                type="number"
                min={0}
                value={form.sort_order}
                onChange={(e) => patch({ sort_order: Number(e.target.value) })}
                className={fieldClass}
              />
            </label>

            <label className="flex items-center gap-2 text-sm font-semibold text-brand-deep">
              <input
                type="checkbox"
                checked={form.is_published}
                onChange={(e) => patch({ is_published: e.target.checked })}
                className="h-4 w-4 accent-[var(--accent)]"
              />
              Published
            </label>
          </div>
        </aside>
      </div>
    </form>
  );
}
