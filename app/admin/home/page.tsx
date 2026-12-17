"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { ImagePlus, Loader2, Plus, Trash2, Upload } from "lucide-react";
import { AdminGuard } from "@/components/admin/AdminGuard";
import { useToast } from "@/components/admin/ToastProvider";
import {
  getAdminHome,
  homeImageUrl,
  homeToPayload,
  updateHome,
  uploadHomeImages,
  uploadHomeVideos,
  type HomePayload,
  type HomeSectionCopy,
} from "@/lib/home-api";

const inputClass =
  "h-11 w-full rounded-xl border border-[var(--line)] bg-white px-3 outline-none focus:border-accent";
const areaClass =
  "w-full rounded-xl border border-[var(--line)] bg-white px-3 py-2.5 outline-none focus:border-accent";

const SECTION_KEYS: { key: keyof HomePayload["sections"]; label: string; hasCta?: boolean }[] = [
  { key: "best_sellers", label: "Best sellers section" },
  { key: "halong", label: "Ha Long section" },
  { key: "lanha", label: "Lan Ha section" },
  { key: "baitulong", label: "Bai Tu Long section" },
  { key: "packages", label: "Packages section", hasCta: true },
  { key: "blog", label: "Blog / News section" },
  { key: "reviews", label: "Reviews section" },
  { key: "specialists", label: "Specialists section", hasCta: true },
];

export default function AdminHomePage() {
  const toast = useToast();
  const heroInputRef = useRef<HTMLInputElement>(null);
  const heroVideoInputRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState<HomePayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await getAdminHome();
        if (!active) return;
        setForm(homeToPayload(res.home));
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Failed to load home settings");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const patch = (partial: Partial<HomePayload>) => {
    setForm((prev) => (prev ? { ...prev, ...partial } : prev));
  };

  const patchSection = (key: keyof HomePayload["sections"], partial: HomeSectionCopy) => {
    setForm((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        sections: {
          ...prev.sections,
          [key]: { ...(prev.sections[key] || {}), ...partial },
        },
      };
    });
  };

  const uploadHero = async (files: FileList | null) => {
    if (!files?.[0]) return;
    setUploading(true);
    try {
      const urls = await uploadHomeImages([files[0]]);
      if (urls[0]) {
        patch({ hero_image: urls[0] });
        toast.success("Hero image uploaded");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
      if (heroInputRef.current) heroInputRef.current.value = "";
    }
  };

  const uploadHeroVideo = async (files: FileList | null) => {
    if (!files?.[0]) return;
    const file = files[0];
    if (file.size > 50 * 1024 * 1024) {
      toast.error("Video must be under 50MB (short clip)");
      return;
    }
    setUploading(true);
    try {
      const urls = await uploadHomeVideos([file]);
      if (urls[0]) {
        patch({ hero_video_url: urls[0], hero_media_type: "video" });
        toast.success("Hero video uploaded");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
      if (heroVideoInputRef.current) heroVideoInputRef.current.value = "";
    }
  };

  const uploadListImage = async (
    files: FileList | null,
    apply: (url: string) => void,
  ) => {
    if (!files?.[0]) return;
    setUploading(true);
    try {
      const urls = await uploadHomeImages([files[0]]);
      if (urls[0]) {
        apply(urls[0]);
        toast.success("Image uploaded");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form) return;
    setSaving(true);
    setError("");
    try {
      const payload: HomePayload = {
        ...form,
        hero_title: form.hero_title.trim(),
        hero_media_type: form.hero_media_type === "video" ? "video" : "image",
        hero_video_url: form.hero_video_url || null,
        trust_items: form.trust_items.map((v) => v.trim()).filter(Boolean),
        packages: form.packages
          .map((p) => ({ title: p.title.trim(), image: p.image }))
          .filter((p) => p.title),
        specialists: form.specialists
          .map((s) => ({
            name: s.name.trim(),
            role: (s.role || "").trim(),
            quote: (s.quote || "").trim(),
            image: s.image,
            tiktok_url: (s.tiktok_url || "").trim() || null,
          }))
          .filter((s) => s.name),
        reviews: form.reviews
          .map((r) => ({
            name: r.name.trim(),
            date: (r.date || "").trim(),
            rating: Number(r.rating) || 5,
            text: (r.text || "").trim(),
            image: r.image,
            tiktok_url: (r.tiktok_url || "").trim() || null,
          }))
          .filter((r) => r.name),
      };
      const res = await updateHome(payload);
      setForm(homeToPayload(res.home));
      toast.success("Home settings saved");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Save failed";
      setError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminGuard>
      <div className="space-y-5">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold text-brand-deep">
            Homepage
          </h1>
          <p className="mt-1 text-sm text-muted">
            Edit hero, trust bar, section titles, packages, specialists and reviews
          </p>
        </div>

        {loading && <p className="text-sm text-muted">Loading homepage settings…</p>}
        {error && !form && (
          <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600">
            {error}
          </p>
        )}

        {form && (
          <form onSubmit={onSubmit} className="space-y-5">
            <section className="rounded-2xl border border-[var(--line)] bg-white p-5 shadow-[0_8px_24px_rgba(13,58,77,0.05)]">
              <h2 className="mb-4 text-base font-bold text-brand-deep">Hero</h2>
              <label className="mb-4 block text-sm">
                <span className="mb-1.5 block font-semibold text-brand-deep">Title</span>
                <textarea
                  rows={3}
                  className={areaClass}
                  value={form.hero_title}
                  onChange={(e) => patch({ hero_title: e.target.value })}
                />
              </label>

              <div className="mb-4">
                <p className="mb-1.5 text-sm font-semibold text-brand-deep">Hero background</p>
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      { value: "image", label: "Image" },
                      { value: "video", label: "Short video" },
                    ] as const
                  ).map((option) => {
                    const active = form.hero_media_type === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => patch({ hero_media_type: option.value })}
                        className={`rounded-full border px-3.5 py-1.5 text-sm font-semibold transition ${
                          active
                            ? "border-accent bg-[#dff3f2] text-accent"
                            : "border-[var(--line)] text-muted hover:border-accent hover:text-accent"
                        }`}
                      >
                        {option.label}
                      </button>
                    );
                  })}
                </div>
                <p className="mt-2 text-xs text-muted">
                  Video plays muted on loop as the homepage background. Prefer MP4/WebM under 50MB.
                </p>
              </div>

              {form.hero_media_type === "video" ? (
                <div className="flex flex-wrap items-start gap-4">
                  <div className="h-36 w-56 overflow-hidden rounded-xl border border-[var(--line)] bg-[#0b1d24]">
                    {form.hero_video_url ? (
                      <video
                        src={homeImageUrl(form.hero_video_url)}
                        className="h-full w-full object-cover"
                        muted
                        playsInline
                        controls
                        preload="metadata"
                      />
                    ) : (
                      <div className="grid h-full place-items-center text-xs text-white/70">
                        No video yet
                      </div>
                    )}
                  </div>
                  <div className="space-y-2">
                    <button
                      type="button"
                      disabled={uploading}
                      onClick={() => heroVideoInputRef.current?.click()}
                      className="inline-flex items-center gap-2 rounded-xl border border-[var(--line)] px-3 py-2 text-sm font-semibold"
                    >
                      <Upload className="h-4 w-4" />
                      {uploading ? "Uploading…" : "Upload short video"}
                    </button>
                    {form.hero_video_url ? (
                      <button
                        type="button"
                        onClick={() => patch({ hero_video_url: null })}
                        className="block text-xs font-semibold text-red-500"
                      >
                        Remove video
                      </button>
                    ) : null}
                    <p className="max-w-xs text-xs text-muted">
                      Optional poster: keep an image uploaded below — used while video loads.
                    </p>
                    <input
                      ref={heroVideoInputRef}
                      type="file"
                      accept="video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov"
                      className="hidden"
                      onChange={(e) => void uploadHeroVideo(e.target.files)}
                    />
                  </div>
                </div>
              ) : null}

              <div className={`flex flex-wrap items-start gap-4 ${form.hero_media_type === "video" ? "mt-4 border-t border-[var(--line)] pt-4" : ""}`}>
                <div className="h-36 w-56 overflow-hidden rounded-xl border border-[var(--line)] bg-[#f7fbfc]">
                  {form.hero_image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={homeImageUrl(form.hero_image)}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="grid h-full place-items-center text-muted">
                      <ImagePlus className="h-6 w-6" />
                    </div>
                  )}
                </div>
                <div className="space-y-2">
                  <button
                    type="button"
                    disabled={uploading}
                    onClick={() => heroInputRef.current?.click()}
                    className="inline-flex items-center gap-2 rounded-xl border border-[var(--line)] px-3 py-2 text-sm font-semibold"
                  >
                    <Upload className="h-4 w-4" />
                    {uploading
                      ? "Uploading…"
                      : form.hero_media_type === "video"
                        ? "Upload poster image"
                        : "Upload hero image"}
                  </button>
                  {form.hero_image ? (
                    <button
                      type="button"
                      onClick={() => patch({ hero_image: null })}
                      className="block text-xs font-semibold text-red-500"
                    >
                      Remove image
                    </button>
                  ) : null}
                  <input
                    ref={heroInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => void uploadHero(e.target.files)}
                  />
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-[var(--line)] bg-white p-5 shadow-[0_8px_24px_rgba(13,58,77,0.05)]">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-base font-bold text-brand-deep">Trust bar</h2>
                <button
                  type="button"
                  onClick={() => patch({ trust_items: [...form.trust_items, ""] })}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-accent"
                >
                  <Plus className="h-3.5 w-3.5" /> Add
                </button>
              </div>
              <div className="space-y-2">
                {form.trust_items.map((item, index) => (
                  <div key={`trust-${index}`} className="flex gap-2">
                    <input
                      className={inputClass}
                      value={item}
                      onChange={(e) => {
                        const next = [...form.trust_items];
                        next[index] = e.target.value;
                        patch({ trust_items: next });
                      }}
                    />
                    <button
                      type="button"
                      onClick={() =>
                        patch({
                          trust_items: form.trust_items.filter((_, i) => i !== index),
                        })
                      }
                      className="rounded-xl border border-red-200 px-3 text-red-500"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-2xl border border-[var(--line)] bg-white p-5 shadow-[0_8px_24px_rgba(13,58,77,0.05)]">
              <h2 className="mb-4 text-base font-bold text-brand-deep">Section titles</h2>
              <div className="space-y-5">
                {SECTION_KEYS.map(({ key, label, hasCta }) => {
                  const section = form.sections[key] || {};
                  return (
                    <div key={key} className="rounded-xl border border-[var(--line)] bg-[#f7fbfc] p-4">
                      <p className="mb-3 text-sm font-bold text-brand-deep">{label}</p>
                      <div className="grid gap-3">
                        <input
                          className={inputClass}
                          placeholder="Title"
                          value={section.title || ""}
                          onChange={(e) => patchSection(key, { title: e.target.value })}
                        />
                        <textarea
                          rows={2}
                          className={areaClass}
                          placeholder="Description"
                          value={section.description || ""}
                          onChange={(e) =>
                            patchSection(key, { description: e.target.value })
                          }
                        />
                        {hasCta ? (
                          <input
                            className={inputClass}
                            placeholder="CTA label"
                            value={section.cta || ""}
                            onChange={(e) => patchSection(key, { cta: e.target.value })}
                          />
                        ) : null}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="rounded-2xl border border-[var(--line)] bg-white p-5 shadow-[0_8px_24px_rgba(13,58,77,0.05)]">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-base font-bold text-brand-deep">Packages</h2>
                <button
                  type="button"
                  onClick={() =>
                    patch({
                      packages: [...form.packages, { title: "", image: null }],
                    })
                  }
                  className="inline-flex items-center gap-1 text-xs font-semibold text-accent"
                >
                  <Plus className="h-3.5 w-3.5" /> Add
                </button>
              </div>
              <div className="space-y-3">
                {form.packages.map((item, index) => (
                  <div
                    key={`pkg-${index}`}
                    className="grid gap-2 rounded-xl border border-[var(--line)] p-3 md:grid-cols-[1fr_auto_auto]"
                  >
                    <input
                      className={inputClass}
                      value={item.title}
                      onChange={(e) => {
                        const next = [...form.packages];
                        next[index] = { ...item, title: e.target.value };
                        patch({ packages: next });
                      }}
                      placeholder="Package title"
                    />
                    <label className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl border border-[var(--line)] px-3 text-xs font-semibold">
                      <Upload className="h-3.5 w-3.5" />
                      Image
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          void uploadListImage(e.target.files, (url) => {
                            const next = [...form.packages];
                            next[index] = { ...item, image: url };
                            patch({ packages: next });
                          })
                        }
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        patch({
                          packages: form.packages.filter((_, i) => i !== index),
                        })
                      }
                      className="rounded-xl border border-red-200 px-3 text-red-500"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-2xl border border-[var(--line)] bg-white p-5 shadow-[0_8px_24px_rgba(13,58,77,0.05)]">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-base font-bold text-brand-deep">Specialists</h2>
                <button
                  type="button"
                  onClick={() =>
                    patch({
                      specialists: [
                        ...form.specialists,
                        {
                          name: "",
                          role: "",
                          quote: "",
                          image: null,
                          tiktok_url: "",
                        },
                      ],
                    })
                  }
                  className="inline-flex items-center gap-1 text-xs font-semibold text-accent"
                >
                  <Plus className="h-3.5 w-3.5" /> Add
                </button>
              </div>
              <div className="space-y-4">
                {form.specialists.map((item, index) => (
                  <div
                    key={`sp-${index}`}
                    className="space-y-2 rounded-xl border border-[var(--line)] bg-[#f7fbfc] p-4"
                  >
                    <div className="grid gap-2 md:grid-cols-2">
                      <input
                        className={inputClass}
                        value={item.name}
                        onChange={(e) => {
                          const next = [...form.specialists];
                          next[index] = { ...item, name: e.target.value };
                          patch({ specialists: next });
                        }}
                        placeholder="Name"
                      />
                      <input
                        className={inputClass}
                        value={item.role || ""}
                        onChange={(e) => {
                          const next = [...form.specialists];
                          next[index] = { ...item, role: e.target.value };
                          patch({ specialists: next });
                        }}
                        placeholder="Role"
                      />
                    </div>
                    <textarea
                      rows={3}
                      className={areaClass}
                      value={item.quote || ""}
                      onChange={(e) => {
                        const next = [...form.specialists];
                        next[index] = { ...item, quote: e.target.value };
                        patch({ specialists: next });
                      }}
                      placeholder="Quote"
                    />
                    <input
                      className={inputClass}
                      value={item.tiktok_url || ""}
                      onChange={(e) => {
                        const next = [...form.specialists];
                        next[index] = { ...item, tiktok_url: e.target.value };
                        patch({ specialists: next });
                      }}
                      placeholder="TikTok video URL (https://www.tiktok.com/@user/video/123...)"
                    />
                    <div className="flex gap-2">
                      <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-[var(--line)] bg-white px-3 text-xs font-semibold">
                        <Upload className="h-3.5 w-3.5" />
                        Image
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) =>
                            void uploadListImage(e.target.files, (url) => {
                              const next = [...form.specialists];
                              next[index] = { ...item, image: url };
                              patch({ specialists: next });
                            })
                          }
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          patch({
                            specialists: form.specialists.filter((_, i) => i !== index),
                          })
                        }
                        className="rounded-xl border border-red-200 px-3 text-red-500"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-2xl border border-[var(--line)] bg-white p-5 shadow-[0_8px_24px_rgba(13,58,77,0.05)]">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-base font-bold text-brand-deep">Reviews</h2>
                <button
                  type="button"
                  onClick={() =>
                    patch({
                      reviews: [
                        ...form.reviews,
                        {
                          name: "",
                          date: "",
                          rating: 5,
                          text: "",
                          image: null,
                          tiktok_url: "",
                        },
                      ],
                    })
                  }
                  className="inline-flex items-center gap-1 text-xs font-semibold text-accent"
                >
                  <Plus className="h-3.5 w-3.5" /> Add
                </button>
              </div>
              <div className="space-y-4">
                {form.reviews.map((item, index) => (
                  <div
                    key={`rv-${index}`}
                    className="space-y-2 rounded-xl border border-[var(--line)] bg-[#f7fbfc] p-4"
                  >
                    <div className="grid gap-2 md:grid-cols-3">
                      <input
                        className={inputClass}
                        value={item.name}
                        onChange={(e) => {
                          const next = [...form.reviews];
                          next[index] = { ...item, name: e.target.value };
                          patch({ reviews: next });
                        }}
                        placeholder="Name"
                      />
                      <input
                        className={inputClass}
                        value={item.date || ""}
                        onChange={(e) => {
                          const next = [...form.reviews];
                          next[index] = { ...item, date: e.target.value };
                          patch({ reviews: next });
                        }}
                        placeholder="Date"
                      />
                      <input
                        type="number"
                        min={1}
                        max={5}
                        className={inputClass}
                        value={item.rating}
                        onChange={(e) => {
                          const next = [...form.reviews];
                          next[index] = { ...item, rating: Number(e.target.value) };
                          patch({ reviews: next });
                        }}
                        placeholder="Rating"
                      />
                    </div>
                    <textarea
                      rows={3}
                      className={areaClass}
                      value={item.text || ""}
                      onChange={(e) => {
                        const next = [...form.reviews];
                        next[index] = { ...item, text: e.target.value };
                        patch({ reviews: next });
                      }}
                      placeholder="Review text"
                    />
                    <input
                      className={inputClass}
                      value={item.tiktok_url || ""}
                      onChange={(e) => {
                        const next = [...form.reviews];
                        next[index] = { ...item, tiktok_url: e.target.value };
                        patch({ reviews: next });
                      }}
                      placeholder="TikTok video URL (https://www.tiktok.com/@user/video/123...)"
                    />
                    <div className="flex gap-2">
                      <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-[var(--line)] bg-white px-3 text-xs font-semibold">
                        <Upload className="h-3.5 w-3.5" />
                        Image
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) =>
                            void uploadListImage(e.target.files, (url) => {
                              const next = [...form.reviews];
                              next[index] = { ...item, image: url };
                              patch({ reviews: next });
                            })
                          }
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          patch({
                            reviews: form.reviews.filter((_, i) => i !== index),
                          })
                        }
                        className="rounded-xl border border-red-200 px-3 text-red-500"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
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
              {saving ? "Saving…" : "Save homepage"}
            </button>
          </form>
        )}
      </div>
    </AdminGuard>
  );
}
