"use client";

import { FormEvent, useRef, useState } from "react";
import { ImagePlus, Plus, Trash2, Upload } from "lucide-react";
import { useToast } from "@/components/admin/ToastProvider";
import {
  getMediaUrl,
  uploadTourImages,
  type TourItineraryDay,
  type TourPayload,
  type TourRoom,
  type TourFaq,
} from "@/lib/admin-api";

type Props = {
  initial: TourPayload;
  submitLabel: string;
  onSubmit: (payload: TourPayload) => Promise<void>;
};

function linesToList(value: string) {
  return value
    .split("\n")
    .map((v) => v.trim())
    .filter(Boolean);
}

function listToLines(value: string[] | undefined) {
  return (value || []).join("\n");
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block text-sm">
      <span className="mb-1.5 block font-semibold text-brand-deep">{label}</span>
      {children}
    </label>
  );
}

const inputClass =
  "h-11 w-full rounded-xl border border-[var(--line)] bg-white px-3 outline-none focus:border-accent";
const areaClass =
  "w-full rounded-xl border border-[var(--line)] bg-white px-3 py-2.5 outline-none focus:border-accent";

export function TourForm({ initial, submitLabel, onSubmit }: Props) {
  const toast = useToast();
  const [form, setForm] = useState<TourPayload>(initial);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const [uploadingMap, setUploadingMap] = useState(false);
  const coverInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);
  const mapInputRef = useRef<HTMLInputElement>(null);

  const set = <K extends keyof TourPayload>(key: K, value: TourPayload[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const onUploadCover = async (files: FileList | null) => {
    if (!files?.[0]) return;
    setUploadingCover(true);
    setError("");
    try {
      const urls = await uploadTourImages([files[0]]);
      if (urls[0]) {
        set("cover_image", urls[0]);
        toast.success("Cover uploaded");
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Cover upload failed";
      setError(message);
      toast.error(message);
    } finally {
      setUploadingCover(false);
      if (coverInputRef.current) coverInputRef.current.value = "";
    }
  };

  const onUploadGallery = async (files: FileList | null) => {
    if (!files?.length) return;
    setUploadingGallery(true);
    setError("");
    try {
      const urls = await uploadTourImages(Array.from(files));
      setForm((prev) => ({
        ...prev,
        gallery_images: [...(prev.gallery_images || []), ...urls],
      }));
      toast.success("Gallery images uploaded");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Gallery upload failed";
      setError(message);
      toast.error(message);
    } finally {
      setUploadingGallery(false);
      if (galleryInputRef.current) galleryInputRef.current.value = "";
    }
  };

  const onUploadMap = async (files: FileList | null) => {
    if (!files?.[0]) return;
    setUploadingMap(true);
    setError("");
    try {
      const urls = await uploadTourImages([files[0]]);
      if (urls[0]) {
        set("map_image", urls[0]);
        toast.success("Travel map uploaded");
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Map upload failed";
      setError(message);
      toast.error(message);
    } finally {
      setUploadingMap(false);
      if (mapInputRef.current) mapInputRef.current.value = "";
    }
  };

  const updateRoom = (index: number, patch: Partial<TourRoom>) => {
    set(
      "rooms",
      form.rooms.map((room, i) => (i === index ? { ...room, ...patch } : room)),
    );
  };

  const updateFaq = (index: number, patch: Partial<TourFaq>) => {
    set(
      "faqs",
      form.faqs.map((faq, i) => (i === index ? { ...faq, ...patch } : faq)),
    );
  };

  const updateItinerary = (
    key: "itinerary_2d1n" | "itinerary_3d2n",
    index: number,
    patch: Partial<TourItineraryDay>,
  ) => {
    set(
      key,
      form[key].map((day, i) => (i === index ? { ...day, ...patch } : day)),
    );
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await onSubmit({
        ...form,
        slug: form.slug.trim(),
        name: form.name.trim(),
        rooms: form.rooms.filter((r) => r.name.trim()),
        faqs: form.faqs.filter((f) => f.q.trim() && f.a.trim()),
        itinerary_2d1n: form.itinerary_2d1n
          .map((d) => ({
            title: d.title.trim(),
            items: (d.items || []).map((i) => i.trim()).filter(Boolean),
          }))
          .filter((d) => d.title),
        itinerary_3d2n: form.itinerary_3d2n
          .map((d) => ({
            title: d.title.trim(),
            items: (d.items || []).map((i) => i.trim()).filter(Boolean),
          }))
          .filter((d) => d.title),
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
    <form onSubmit={handleSubmit} className="space-y-6">
      <section className="rounded-2xl border border-[var(--line)] bg-white p-5 shadow-[0_8px_24px_rgba(13,58,77,0.05)]">
        <h2 className="mb-4 text-base font-bold text-brand-deep">Basic information</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Name *">
            <input
              required
              className={inputClass}
              value={form.name}
              onChange={(e) => set("name", e.target.value)}
            />
          </Field>
          <Field label="Slug">
            <input
              className={inputClass}
              value={form.slug}
              onChange={(e) => set("slug", e.target.value)}
              placeholder="auto from name if empty"
            />
          </Field>
          <Field label="Bay / Destination *">
            <select
              className={inputClass}
              value={form.bay}
              onChange={(e) => set("bay", e.target.value)}
            >
              <option>Ha Long Bay</option>
              <option>Lan Ha Bay</option>
              <option>Bai Tu Long Bay</option>
            </select>
          </Field>
          <Field label="Pickup">
            <input
              className={inputClass}
              value={form.pickup || ""}
              onChange={(e) => set("pickup", e.target.value)}
            />
          </Field>
          <Field label="Price ($)">
            <input
              type="number"
              min={0}
              className={inputClass}
              value={form.price ?? ""}
              onChange={(e) =>
                set("price", e.target.value === "" ? null : Number(e.target.value))
              }
            />
          </Field>
          <Field label="Duration *">
            <select
              className={inputClass}
              value={form.duration}
              onChange={(e) => set("duration", e.target.value)}
            >
              <option value="Day tour">Day tour</option>
              <option value="Overnight Tour">Overnight Tour</option>
            </select>
          </Field>
          <Field label="Sea route">
            <input
              className={inputClass}
              value={form.sea_route || ""}
              onChange={(e) => set("sea_route", e.target.value)}
            />
          </Field>
          <Field label="Category *">
            <select
              className={inputClass}
              value={form.category}
              onChange={(e) => set("category", e.target.value)}
            >
              <option value="regular">regular</option>
              <option value="best-seller">best-seller</option>
              <option value="package">package</option>
            </select>
          </Field>
          <Field label="Rating (1-5)">
            <input
              type="number"
              min={1}
              max={5}
              className={inputClass}
              value={form.rating}
              onChange={(e) => set("rating", Number(e.target.value))}
            />
          </Field>
          <Field label="Cabins">
            <input
              type="number"
              min={0}
              className={inputClass}
              value={form.cabins}
              onChange={(e) => set("cabins", Number(e.target.value))}
            />
          </Field>
          <Field label="Available seats *">
            <input
              type="number"
              min={0}
              required
              className={inputClass}
              value={form.available_seats}
              onChange={(e) => set("available_seats", Number(e.target.value))}
            />
            <p className="mt-1 text-xs text-muted">
              Decreases on each booking. When it reaches 0 the tour closes automatically.
            </p>
          </Field>
          <Field label="Reviews count">
            <input
              type="number"
              min={0}
              className={inputClass}
              value={form.reviews}
              onChange={(e) => set("reviews", Number(e.target.value))}
            />
          </Field>
          <Field label="Image seed">
            <input
              type="number"
              min={0}
              className={inputClass}
              value={form.seed}
              onChange={(e) => set("seed", Number(e.target.value))}
            />
          </Field>
          <Field label="Image prompt">
            <input
              className={inputClass}
              value={form.prompt || ""}
              onChange={(e) => set("prompt", e.target.value)}
            />
          </Field>
          <label className="flex items-center gap-2 text-sm font-semibold text-brand-deep md:col-span-2">
            <input
              type="checkbox"
              checked={form.is_published}
              onChange={(e) => set("is_published", e.target.checked)}
              className="h-4 w-4 accent-[var(--accent)]"
            />
            Published
          </label>
        </div>
        <div className="mt-4">
          <Field label="Overview">
            <textarea
              rows={4}
              className={areaClass}
              value={form.overview || ""}
              onChange={(e) => set("overview", e.target.value)}
            />
          </Field>
        </div>
      </section>

      <section className="rounded-2xl border border-[var(--line)] bg-white p-5 shadow-[0_8px_24px_rgba(13,58,77,0.05)]">
        <h2 className="mb-3 text-base font-bold text-brand-deep">Images</h2>

        <div className="grid gap-4 md:grid-cols-[160px_1fr]">
          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <p className="text-xs font-semibold text-brand-deep">Cover</p>
              <button
                type="button"
                disabled={uploadingCover}
                onClick={() => coverInputRef.current?.click()}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-accent disabled:opacity-60"
              >
                <Upload className="h-3 w-3" />
                {uploadingCover ? "…" : "Upload"}
              </button>
              <input
                ref={coverInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                className="hidden"
                onChange={(e) => void onUploadCover(e.target.files)}
              />
            </div>
            {form.cover_image ? (
              <div className="relative h-24 w-full overflow-hidden rounded-lg border border-[var(--line)] bg-[#f7fbfc]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={getMediaUrl(form.cover_image)}
                  alt="Cover"
                  className="h-full w-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => set("cover_image", null)}
                  className="absolute top-1 right-1 rounded-md bg-white/95 p-1 text-red-500 shadow"
                  aria-label="Remove cover"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                disabled={uploadingCover}
                onClick={() => coverInputRef.current?.click()}
                className="flex h-24 w-full flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-[var(--line)] bg-[#f7fbfc] text-[11px] text-muted transition hover:border-accent hover:text-accent"
              >
                <ImagePlus className="h-4 w-4" />
                {uploadingCover ? "Uploading…" : "Add cover"}
              </button>
            )}
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <p className="text-xs font-semibold text-brand-deep">
                Gallery ({form.gallery_images?.length || 0})
              </p>
              <button
                type="button"
                disabled={uploadingGallery}
                onClick={() => galleryInputRef.current?.click()}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-accent disabled:opacity-60"
              >
                <Plus className="h-3 w-3" />
                {uploadingGallery ? "…" : "Add"}
              </button>
              <input
                ref={galleryInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                multiple
                className="hidden"
                onChange={(e) => void onUploadGallery(e.target.files)}
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {(form.gallery_images || []).map((src, index) => (
                <div
                  key={`${src}-${index}`}
                  className="group relative h-16 w-16 overflow-hidden rounded-lg border border-[var(--line)] bg-[#f7fbfc]"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={getMediaUrl(src)}
                    alt={`Gallery ${index + 1}`}
                    className="h-full w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      set(
                        "gallery_images",
                        form.gallery_images.filter((_, i) => i !== index),
                      )
                    }
                    className="absolute top-0.5 right-0.5 rounded bg-white/95 p-0.5 text-red-500 shadow"
                    aria-label="Remove image"
                  >
                    <Trash2 className="h-2.5 w-2.5" />
                  </button>
                </div>
              ))}
              <button
                type="button"
                disabled={uploadingGallery}
                onClick={() => galleryInputRef.current?.click()}
                className="flex h-16 w-16 flex-col items-center justify-center gap-0.5 rounded-lg border border-dashed border-[var(--line)] bg-[#f7fbfc] text-[10px] text-muted transition hover:border-accent hover:text-accent"
              >
                <ImagePlus className="h-3.5 w-3.5" />
                Add
              </button>
            </div>
          </div>
        </div>

        <div className="mt-5 border-t border-[var(--line)] pt-5">
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-brand-deep">Cruise travel map</p>
              <p className="text-[11px] text-muted">
                Shown in the “View cruise travel map” popup on the tour page
              </p>
            </div>
            <button
              type="button"
              disabled={uploadingMap}
              onClick={() => mapInputRef.current?.click()}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-accent disabled:opacity-60"
            >
              <Upload className="h-3 w-3" />
              {uploadingMap ? "…" : "Upload"}
            </button>
            <input
              ref={mapInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              className="hidden"
              onChange={(e) => void onUploadMap(e.target.files)}
            />
          </div>
          {form.map_image ? (
            <div className="relative overflow-hidden rounded-xl border border-[var(--line)] bg-[#f7fbfc]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={getMediaUrl(form.map_image)}
                alt="Cruise travel map"
                className="max-h-64 w-full object-contain"
              />
              <button
                type="button"
                onClick={() => set("map_image", null)}
                className="absolute top-2 right-2 rounded-md bg-white/95 p-1.5 text-red-500 shadow"
                aria-label="Remove map"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={uploadingMap}
              onClick={() => mapInputRef.current?.click()}
              className="flex h-28 w-full flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-[var(--line)] bg-[#f7fbfc] text-xs text-muted transition hover:border-accent hover:text-accent"
            >
              <ImagePlus className="h-5 w-5" />
              {uploadingMap ? "Uploading…" : "Add travel map image"}
            </button>
          )}
        </div>
      </section>

      <section className="rounded-2xl border border-[var(--line)] bg-white p-5 shadow-[0_8px_24px_rgba(13,58,77,0.05)]">
        <h2 className="mb-4 text-base font-bold text-brand-deep">Lists (one item per line)</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {(
            [
              ["types", "Types"],
              ["activities", "Activities"],
              ["amenities", "Amenities"],
              ["facilities", "Facilities"],
              ["highlights", "Highlights"],
              ["included", "Included"],
              ["excluded", "Excluded"],
            ] as const
          ).map(([key, label]) => (
            <Field key={key} label={label}>
              <textarea
                rows={key === "highlights" || key === "included" ? 5 : 4}
                className={areaClass}
                value={listToLines(form[key])}
                onChange={(e) => set(key, linesToList(e.target.value))}
              />
            </Field>
          ))}
        </div>
      </section>

      {(
        form.duration === "Day tour"
          ? ([["itinerary_2d1n", "Day itinerary"]] as const)
          : ([
              ["itinerary_2d1n", "Itinerary 2D1N"],
              ["itinerary_3d2n", "Itinerary 3D2N"],
            ] as const)
      ).map(([key, title]) => (
        <section
          key={key}
          className="rounded-2xl border border-[var(--line)] bg-white p-5 shadow-[0_8px_24px_rgba(13,58,77,0.05)]"
        >
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="text-base font-bold text-brand-deep">{title}</h2>
            <button
              type="button"
              className="inline-flex items-center gap-1 rounded-full border border-[var(--line)] px-3 py-1.5 text-xs font-semibold"
              onClick={() =>
                set(key, [...form[key], { title: `DAY ${form[key].length + 1}`, items: [""] }])
              }
            >
              <Plus className="h-3.5 w-3.5" /> Add day
            </button>
          </div>
          <div className="space-y-4">
            {form[key].map((day, index) => (
              <div key={`${key}-${index}`} className="rounded-xl bg-[#f7fbfc] p-4">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <input
                    className={inputClass}
                    value={day.title}
                    onChange={(e) => updateItinerary(key, index, { title: e.target.value })}
                    placeholder="Day title"
                  />
                  <button
                    type="button"
                    className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                    onClick={() => set(key, form[key].filter((_, i) => i !== index))}
                    aria-label="Remove day"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <textarea
                  rows={4}
                  className={areaClass}
                  value={(day.items || []).join("\n")}
                  onChange={(e) =>
                    updateItinerary(key, index, { items: e.target.value.split("\n") })
                  }
                  placeholder="One schedule item per line"
                />
              </div>
            ))}
          </div>
        </section>
      ))}

      <section className="rounded-2xl border border-[var(--line)] bg-white p-5 shadow-[0_8px_24px_rgba(13,58,77,0.05)]">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-base font-bold text-brand-deep">Rooms</h2>
          <button
            type="button"
            className="inline-flex items-center gap-1 rounded-full border border-[var(--line)] px-3 py-1.5 text-xs font-semibold"
            onClick={() =>
              set("rooms", [
                ...form.rooms,
                {
                  id: `room-${form.rooms.length + 1}`,
                  name: "",
                  pax: 2,
                  size: "15 m2",
                  feature: "Balcony",
                  price: form.price || 0,
                },
              ])
            }
          >
            <Plus className="h-3.5 w-3.5" /> Add room
          </button>
        </div>
        <div className="space-y-3">
          {form.rooms.map((room, index) => (
            <div
              key={`room-${index}`}
              className="grid gap-3 rounded-xl bg-[#f7fbfc] p-4 md:grid-cols-6"
            >
              <input
                className={inputClass}
                placeholder="id"
                value={room.id}
                onChange={(e) => updateRoom(index, { id: e.target.value })}
              />
              <input
                className={inputClass}
                placeholder="name"
                value={room.name}
                onChange={(e) => updateRoom(index, { name: e.target.value })}
              />
              <input
                type="number"
                min={1}
                className={inputClass}
                placeholder="pax"
                value={room.pax}
                onChange={(e) => updateRoom(index, { pax: Number(e.target.value) })}
              />
              <input
                className={inputClass}
                placeholder="size"
                value={room.size}
                onChange={(e) => updateRoom(index, { size: e.target.value })}
              />
              <input
                className={inputClass}
                placeholder="feature"
                value={room.feature}
                onChange={(e) => updateRoom(index, { feature: e.target.value })}
              />
              <div className="flex gap-2">
                <input
                  type="number"
                  min={0}
                  className={inputClass}
                  placeholder="price"
                  value={room.price}
                  onChange={(e) => updateRoom(index, { price: Number(e.target.value) })}
                />
                <button
                  type="button"
                  className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                  onClick={() => set("rooms", form.rooms.filter((_, i) => i !== index))}
                  aria-label="Remove room"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-[var(--line)] bg-white p-5 shadow-[0_8px_24px_rgba(13,58,77,0.05)]">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-base font-bold text-brand-deep">FAQs</h2>
          <button
            type="button"
            className="inline-flex items-center gap-1 rounded-full border border-[var(--line)] px-3 py-1.5 text-xs font-semibold"
            onClick={() => set("faqs", [...form.faqs, { q: "", a: "" }])}
          >
            <Plus className="h-3.5 w-3.5" /> Add FAQ
          </button>
        </div>
        <div className="space-y-3">
          {form.faqs.map((faq, index) => (
            <div key={`faq-${index}`} className="rounded-xl bg-[#f7fbfc] p-4">
              <div className="mb-2 flex gap-2">
                <input
                  className={inputClass}
                  placeholder="Question"
                  value={faq.q}
                  onChange={(e) => updateFaq(index, { q: e.target.value })}
                />
                <button
                  type="button"
                  className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                  onClick={() => set("faqs", form.faqs.filter((_, i) => i !== index))}
                  aria-label="Remove FAQ"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <textarea
                rows={3}
                className={areaClass}
                placeholder="Answer"
                value={faq.a}
                onChange={(e) => updateFaq(index, { a: e.target.value })}
              />
            </div>
          ))}
        </div>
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
