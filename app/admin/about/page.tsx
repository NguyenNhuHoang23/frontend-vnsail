"use client";

import { FormEvent, useEffect, useState } from "react";
import { Loader2, Plus, Trash2, Upload } from "lucide-react";
import { AdminGuard } from "@/components/admin/AdminGuard";
import { useToast } from "@/components/admin/ToastProvider";
import {
  aboutImageUrl,
  aboutToPayload,
  getAdminAbout,
  updateAbout,
  uploadAboutImages,
  type AboutPayload,
} from "@/lib/about-api";

const inputClass =
  "h-11 w-full rounded-xl border border-[var(--line)] bg-white px-3 outline-none focus:border-accent";
const areaClass =
  "w-full rounded-xl border border-[var(--line)] bg-white px-3 py-2.5 outline-none focus:border-accent";

export default function AdminAboutPage() {
  const toast = useToast();
  const [form, setForm] = useState<AboutPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await getAdminAbout();
        if (!active) return;
        setForm(aboutToPayload(res.about));
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Failed to load about page");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const patch = (partial: Partial<AboutPayload>) => {
    setForm((prev) => (prev ? { ...prev, ...partial } : prev));
  };

  const uploadImage = async (files: FileList | null, apply: (url: string) => void) => {
    if (!files?.[0]) return;
    setUploading(true);
    try {
      const urls = await uploadAboutImages([files[0]]);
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
      const payload: AboutPayload = {
        ...form,
        hero_title: form.hero_title.trim(),
        hero_subtitle: form.hero_subtitle.trim(),
        top_cruises_title: form.top_cruises_title.trim(),
        about_block: {
          ...form.about_block,
          paragraphs: (form.about_block.paragraphs || [])
            .map((p) => p.trim())
            .filter(Boolean),
        },
        love_block: {
          ...form.love_block,
          paragraphs: (form.love_block.paragraphs || [])
            .map((p) => p.trim())
            .filter(Boolean),
        },
        memory: {
          ...form.memory,
          paragraphs: (form.memory.paragraphs || []).map((p) => p.trim()).filter(Boolean),
        },
        why: {
          ...form.why,
          items: (form.why.items || [])
            .map((i) => ({ title: i.title.trim(), text: i.text.trim() }))
            .filter((i) => i.title),
        },
        steps: {
          ...form.steps,
          items: (form.steps.items || [])
            .map((i) => ({
              step: i.step.trim(),
              title: i.title.trim(),
              text: i.text.trim(),
            }))
            .filter((i) => i.title),
        },
        reviews: {
          ...form.reviews,
          items: (form.reviews.items || [])
            .map((i) => ({ name: i.name.trim(), text: i.text.trim() }))
            .filter((i) => i.name),
        },
        gallery: {
          ...form.gallery,
          images: (form.gallery.images || []).map((i) => i.trim()).filter(Boolean),
        },
      };
      const res = await updateAbout(payload);
      setForm(aboutToPayload(res.about));
      toast.success("About page saved");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Save failed";
      setError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  if (!form && loading) {
    return (
      <AdminGuard>
        <p className="text-sm text-muted">Loading about page…</p>
      </AdminGuard>
    );
  }

  if (!form) {
    return (
      <AdminGuard>
        <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600">
          {error || "Failed to load"}
        </p>
      </AdminGuard>
    );
  }

  return (
    <AdminGuard>
      <div className="space-y-5">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold text-brand-deep">
            About Us
          </h1>
          <p className="mt-1 text-sm text-muted">
            Edit hero, story blocks, mission, why choose us, steps, reviews and gallery
          </p>
        </div>

        <form onSubmit={onSubmit} className="space-y-5">
          <section className="rounded-2xl border border-[var(--line)] bg-white p-5 shadow-[0_8px_24px_rgba(13,58,77,0.05)]">
            <h2 className="mb-4 text-base font-bold text-brand-deep">Hero</h2>
            <div className="grid gap-3">
              <input
                className={inputClass}
                value={form.hero_title}
                onChange={(e) => patch({ hero_title: e.target.value })}
                placeholder="Hero title"
              />
              <input
                className={inputClass}
                value={form.hero_subtitle}
                onChange={(e) => patch({ hero_subtitle: e.target.value })}
                placeholder="Hero subtitle"
              />

              <div>
                <p className="mb-1.5 text-sm font-semibold text-brand-deep">Hero media</p>
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      { value: "image", label: "Image" },
                      { value: "video", label: "YouTube video" },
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
              </div>

              {form.hero_media_type === "video" ? (
                <label className="block text-sm">
                  <span className="mb-1.5 block font-semibold text-brand-deep">YouTube link</span>
                  <input
                    className={inputClass}
                    value={form.hero_video_url || ""}
                    onChange={(e) => patch({ hero_video_url: e.target.value || null })}
                    placeholder="https://www.youtube.com/watch?v=... or https://youtu.be/..."
                  />
                  <span className="mt-1.5 block text-xs text-muted">
                    Paste a full YouTube URL. It will show in the first media block on About Us.
                  </span>
                </label>
              ) : (
                <ImageField
                  label="Hero image"
                  src={form.hero_image}
                  uploading={uploading}
                  onUpload={(files) =>
                    void uploadImage(files, (url) => patch({ hero_image: url }))
                  }
                  onClear={() => patch({ hero_image: null })}
                />
              )}
            </div>
          </section>

          <TextBlockEditor
            title="About block"
            block={form.about_block}
            showBadge
            uploading={uploading}
            onChange={(about_block) => patch({ about_block })}
            onUpload={(files) =>
              void uploadImage(files, (url) =>
                patch({ about_block: { ...form.about_block, image: url } }),
              )
            }
          />

          <TextBlockEditor
            title="Love block"
            block={form.love_block}
            uploading={uploading}
            onChange={(love_block) => patch({ love_block })}
            onUpload={(files) =>
              void uploadImage(files, (url) =>
                patch({ love_block: { ...form.love_block, image: url } }),
              )
            }
          />

          <section className="rounded-2xl border border-[var(--line)] bg-white p-5 shadow-[0_8px_24px_rgba(13,58,77,0.05)]">
            <h2 className="mb-4 text-base font-bold text-brand-deep">Mission</h2>
            <div className="grid gap-3">
              <input
                className={inputClass}
                value={form.mission.title || ""}
                onChange={(e) =>
                  patch({ mission: { ...form.mission, title: e.target.value } })
                }
                placeholder="Mission title"
              />
              <textarea
                rows={3}
                className={areaClass}
                value={form.mission.text || ""}
                onChange={(e) =>
                  patch({ mission: { ...form.mission, text: e.target.value } })
                }
                placeholder="Mission text"
              />
              <ImageField
                label="Mission image"
                src={form.mission.image || null}
                uploading={uploading}
                onUpload={(files) =>
                  void uploadImage(files, (url) =>
                    patch({ mission: { ...form.mission, image: url } }),
                  )
                }
                onClear={() => patch({ mission: { ...form.mission, image: null } })}
              />
            </div>
          </section>

          <section className="rounded-2xl border border-[var(--line)] bg-white p-5 shadow-[0_8px_24px_rgba(13,58,77,0.05)]">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-base font-bold text-brand-deep">Why choose us</h2>
              <button
                type="button"
                onClick={() =>
                  patch({
                    why: {
                      ...form.why,
                      items: [...(form.why.items || []), { title: "", text: "" }],
                    },
                  })
                }
                className="inline-flex items-center gap-1 text-xs font-semibold text-accent"
              >
                <Plus className="h-3.5 w-3.5" /> Add item
              </button>
            </div>
            <div className="mb-4 grid gap-3">
              <input
                className={inputClass}
                value={form.why.title || ""}
                onChange={(e) => patch({ why: { ...form.why, title: e.target.value } })}
                placeholder="Section title"
              />
              <input
                className={inputClass}
                value={form.why.center_text || ""}
                onChange={(e) =>
                  patch({ why: { ...form.why, center_text: e.target.value } })
                }
                placeholder="Center text"
              />
            </div>
            <div className="mb-4 grid gap-3 md:grid-cols-2">
              <ImageField
                label="Left image"
                src={form.why.left_image || null}
                uploading={uploading}
                onUpload={(files) =>
                  void uploadImage(files, (url) =>
                    patch({ why: { ...form.why, left_image: url } }),
                  )
                }
                onClear={() => patch({ why: { ...form.why, left_image: null } })}
              />
              <ImageField
                label="Right image"
                src={form.why.right_image || null}
                uploading={uploading}
                onUpload={(files) =>
                  void uploadImage(files, (url) =>
                    patch({ why: { ...form.why, right_image: url } }),
                  )
                }
                onClear={() => patch({ why: { ...form.why, right_image: null } })}
              />
            </div>
            <div className="space-y-3">
              {(form.why.items || []).map((item, index) => (
                <div
                  key={`why-${index}`}
                  className="space-y-2 rounded-xl border border-[var(--line)] bg-[#f7fbfc] p-3"
                >
                  <div className="flex gap-2">
                    <input
                      className={inputClass}
                      value={item.title}
                      onChange={(e) => {
                        const items = [...(form.why.items || [])];
                        items[index] = { ...item, title: e.target.value };
                        patch({ why: { ...form.why, items } });
                      }}
                      placeholder="Title"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        patch({
                          why: {
                            ...form.why,
                            items: (form.why.items || []).filter((_, i) => i !== index),
                          },
                        })
                      }
                      className="rounded-xl border border-red-200 px-3 text-red-500"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <textarea
                    rows={3}
                    className={areaClass}
                    value={item.text}
                    onChange={(e) => {
                      const items = [...(form.why.items || [])];
                      items[index] = { ...item, text: e.target.value };
                      patch({ why: { ...form.why, items } });
                    }}
                    placeholder="Text"
                  />
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-[var(--line)] bg-white p-5 shadow-[0_8px_24px_rgba(13,58,77,0.05)]">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-base font-bold text-brand-deep">Booking steps</h2>
              <button
                type="button"
                onClick={() =>
                  patch({
                    steps: {
                      ...form.steps,
                      items: [
                        ...(form.steps.items || []),
                        {
                          step: String((form.steps.items?.length || 0) + 1).padStart(2, "0"),
                          title: "",
                          text: "",
                        },
                      ],
                    },
                  })
                }
                className="inline-flex items-center gap-1 text-xs font-semibold text-accent"
              >
                <Plus className="h-3.5 w-3.5" /> Add step
              </button>
            </div>
            <div className="mb-4 grid gap-3">
              <input
                className={inputClass}
                value={form.steps.title || ""}
                onChange={(e) =>
                  patch({ steps: { ...form.steps, title: e.target.value } })
                }
                placeholder="Section title"
              />
              <textarea
                rows={2}
                className={areaClass}
                value={form.steps.footer || ""}
                onChange={(e) =>
                  patch({ steps: { ...form.steps, footer: e.target.value } })
                }
                placeholder="Footer text"
              />
              <input
                className={inputClass}
                value={form.steps.cta || ""}
                onChange={(e) =>
                  patch({ steps: { ...form.steps, cta: e.target.value } })
                }
                placeholder="CTA"
              />
            </div>
            <div className="space-y-3">
              {(form.steps.items || []).map((item, index) => (
                <div
                  key={`step-${index}`}
                  className="grid gap-2 rounded-xl border border-[var(--line)] bg-[#f7fbfc] p-3 md:grid-cols-[80px_1fr_auto]"
                >
                  <input
                    className={inputClass}
                    value={item.step}
                    onChange={(e) => {
                      const items = [...(form.steps.items || [])];
                      items[index] = { ...item, step: e.target.value };
                      patch({ steps: { ...form.steps, items } });
                    }}
                    placeholder="01"
                  />
                  <div className="space-y-2">
                    <input
                      className={inputClass}
                      value={item.title}
                      onChange={(e) => {
                        const items = [...(form.steps.items || [])];
                        items[index] = { ...item, title: e.target.value };
                        patch({ steps: { ...form.steps, items } });
                      }}
                      placeholder="Title"
                    />
                    <textarea
                      rows={2}
                      className={areaClass}
                      value={item.text}
                      onChange={(e) => {
                        const items = [...(form.steps.items || [])];
                        items[index] = { ...item, text: e.target.value };
                        patch({ steps: { ...form.steps, items } });
                      }}
                      placeholder="Text"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      patch({
                        steps: {
                          ...form.steps,
                          items: (form.steps.items || []).filter((_, i) => i !== index),
                        },
                      })
                    }
                    className="h-11 rounded-xl border border-red-200 px-3 text-red-500"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </section>

          <TextBlockEditor
            title="Memory makers"
            block={form.memory}
            showCta
            uploading={uploading}
            onChange={(memory) => patch({ memory })}
            onUpload={(files) =>
              void uploadImage(files, (url) =>
                patch({ memory: { ...form.memory, image: url } }),
              )
            }
          />

          <section className="rounded-2xl border border-[var(--line)] bg-white p-5 shadow-[0_8px_24px_rgba(13,58,77,0.05)]">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-base font-bold text-brand-deep">Reviews</h2>
              <button
                type="button"
                onClick={() =>
                  patch({
                    reviews: {
                      ...form.reviews,
                      items: [...(form.reviews.items || []), { name: "", text: "" }],
                    },
                  })
                }
                className="inline-flex items-center gap-1 text-xs font-semibold text-accent"
              >
                <Plus className="h-3.5 w-3.5" /> Add
              </button>
            </div>
            <input
              className={`${inputClass} mb-3`}
              value={form.reviews.title || ""}
              onChange={(e) =>
                patch({ reviews: { ...form.reviews, title: e.target.value } })
              }
              placeholder="Reviews title"
            />
            <div className="space-y-3">
              {(form.reviews.items || []).map((item, index) => (
                <div
                  key={`rv-${index}`}
                  className="space-y-2 rounded-xl border border-[var(--line)] bg-[#f7fbfc] p-3"
                >
                  <div className="flex gap-2">
                    <input
                      className={inputClass}
                      value={item.name}
                      onChange={(e) => {
                        const items = [...(form.reviews.items || [])];
                        items[index] = { ...item, name: e.target.value };
                        patch({ reviews: { ...form.reviews, items } });
                      }}
                      placeholder="Name"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        patch({
                          reviews: {
                            ...form.reviews,
                            items: (form.reviews.items || []).filter((_, i) => i !== index),
                          },
                        })
                      }
                      className="rounded-xl border border-red-200 px-3 text-red-500"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <textarea
                    rows={3}
                    className={areaClass}
                    value={item.text}
                    onChange={(e) => {
                      const items = [...(form.reviews.items || [])];
                      items[index] = { ...item, text: e.target.value };
                      patch({ reviews: { ...form.reviews, items } });
                    }}
                    placeholder="Review text"
                  />
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-[var(--line)] bg-white p-5 shadow-[0_8px_24px_rgba(13,58,77,0.05)]">
            <h2 className="mb-3 text-base font-bold text-brand-deep">Top cruises title</h2>
            <input
              className={inputClass}
              value={form.top_cruises_title}
              onChange={(e) => patch({ top_cruises_title: e.target.value })}
              placeholder="Our Top 5 Cruises"
            />
          </section>

          <section className="rounded-2xl border border-[var(--line)] bg-white p-5 shadow-[0_8px_24px_rgba(13,58,77,0.05)]">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-base font-bold text-brand-deep">Happy moments gallery</h2>
              <button
                type="button"
                onClick={() =>
                  patch({
                    gallery: {
                      ...form.gallery,
                      images: [...(form.gallery.images || []), ""],
                    },
                  })
                }
                className="inline-flex items-center gap-1 text-xs font-semibold text-accent"
              >
                <Plus className="h-3.5 w-3.5" /> Add slot
              </button>
            </div>
            <input
              className={`${inputClass} mb-3`}
              value={form.gallery.title || ""}
              onChange={(e) =>
                patch({ gallery: { ...form.gallery, title: e.target.value } })
              }
              placeholder="Gallery title"
            />
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {(form.gallery.images || []).map((image, index) => (
                <div
                  key={`g-${index}`}
                  className="rounded-xl border border-[var(--line)] bg-[#f7fbfc] p-3"
                >
                  <div className="mb-2 h-28 overflow-hidden rounded-lg bg-white">
                    {image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={aboutImageUrl(image)}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="grid h-full place-items-center text-xs text-muted">
                        No image
                      </div>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <label className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-lg border border-[var(--line)] bg-white px-2 py-2 text-xs font-semibold">
                      <Upload className="h-3.5 w-3.5" />
                      Upload
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          void uploadImage(e.target.files, (url) => {
                            const images = [...(form.gallery.images || [])];
                            images[index] = url;
                            patch({ gallery: { ...form.gallery, images } });
                          })
                        }
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        patch({
                          gallery: {
                            ...form.gallery,
                            images: (form.gallery.images || []).filter(
                              (_, i) => i !== index,
                            ),
                          },
                        })
                      }
                      className="rounded-lg border border-red-200 px-2 text-red-500"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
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
            {saving ? "Saving…" : "Save About Us"}
          </button>
        </form>
      </div>
    </AdminGuard>
  );
}

function ImageField({
  label,
  src,
  uploading,
  onUpload,
  onClear,
}: {
  label: string;
  src: string | null;
  uploading: boolean;
  onUpload: (files: FileList | null) => void;
  onClear: () => void;
}) {
  return (
    <div className="space-y-2">
      <p className="text-xs font-semibold text-muted uppercase">{label}</p>
      <div className="h-28 w-full max-w-xs overflow-hidden rounded-xl border border-[var(--line)] bg-[#f7fbfc]">
        {src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={aboutImageUrl(src)} alt="" className="h-full w-full object-cover" />
        ) : (
          <div className="grid h-full place-items-center text-xs text-muted">No image</div>
        )}
      </div>
      <div className="flex gap-2">
        <label className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-[var(--line)] px-3 py-2 text-xs font-semibold">
          <Upload className="h-3.5 w-3.5" />
          {uploading ? "Uploading…" : "Upload"}
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => onUpload(e.target.files)}
          />
        </label>
        {src ? (
          <button
            type="button"
            onClick={onClear}
            className="text-xs font-semibold text-red-500"
          >
            Remove
          </button>
        ) : null}
      </div>
    </div>
  );
}

function TextBlockEditor({
  title,
  block,
  showBadge,
  showCta,
  uploading,
  onChange,
  onUpload,
}: {
  title: string;
  block: AboutPayload["about_block"];
  showBadge?: boolean;
  showCta?: boolean;
  uploading: boolean;
  onChange: (block: AboutPayload["about_block"]) => void;
  onUpload: (files: FileList | null) => void;
}) {
  return (
    <section className="rounded-2xl border border-[var(--line)] bg-white p-5 shadow-[0_8px_24px_rgba(13,58,77,0.05)]">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-base font-bold text-brand-deep">{title}</h2>
        <button
          type="button"
          onClick={() =>
            onChange({
              ...block,
              paragraphs: [...(block.paragraphs || []), ""],
            })
          }
          className="inline-flex items-center gap-1 text-xs font-semibold text-accent"
        >
          <Plus className="h-3.5 w-3.5" /> Add paragraph
        </button>
      </div>
      <div className="grid gap-3">
        <input
          className={inputClass}
          value={block.title || ""}
          onChange={(e) => onChange({ ...block, title: e.target.value })}
          placeholder="Title"
        />
        {showBadge ? (
          <input
            className={inputClass}
            value={block.badge || ""}
            onChange={(e) => onChange({ ...block, badge: e.target.value })}
            placeholder="Badge text"
          />
        ) : null}
        {showCta ? (
          <input
            className={inputClass}
            value={block.cta || ""}
            onChange={(e) => onChange({ ...block, cta: e.target.value })}
            placeholder="CTA"
          />
        ) : null}
        {(block.paragraphs || []).map((p, index) => (
          <div key={`${title}-p-${index}`} className="flex gap-2">
            <textarea
              rows={3}
              className={areaClass}
              value={p}
              onChange={(e) => {
                const paragraphs = [...(block.paragraphs || [])];
                paragraphs[index] = e.target.value;
                onChange({ ...block, paragraphs });
              }}
              placeholder={`Paragraph ${index + 1}`}
            />
            <button
              type="button"
              onClick={() =>
                onChange({
                  ...block,
                  paragraphs: (block.paragraphs || []).filter((_, i) => i !== index),
                })
              }
              className="rounded-xl border border-red-200 px-3 text-red-500"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
        <ImageField
          label="Image"
          src={block.image || null}
          uploading={uploading}
          onUpload={onUpload}
          onClear={() => onChange({ ...block, image: null })}
        />
      </div>
    </section>
  );
}
