"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Play, X } from "lucide-react";
import { AiImage } from "@/components/AiImage";
import { useHomeSettings } from "@/components/HomeProvider";
import { heroImage as fallbackHeroImage } from "@/data/home";
import { homeImageUrl, tikTokEmbedSrc, type HomeReview } from "@/lib/home-api";
import { aiImage } from "@/lib/pollinations";

const GAP = 24;

function easeOutCubic(t: number) {
  return 1 - (1 - t) ** 3;
}

type TikTokItem = {
  name: string;
  url: string;
  embed: string | null;
};

function reviewTikTok(review: HomeReview): TikTokItem | null {
  const url = (review.tiktok_url || "").trim();
  if (!url) return null;
  return {
    name: review.name,
    url,
    embed: tikTokEmbedSrc(url),
  };
}

export function CustomerReviews() {
  const { home } = useHomeSettings();
  const reviews = home.reviews?.length ? home.reviews : [];
  const reviewsTitle = home.sections.reviews?.title || "Customer reviews";
  const bgImage = homeImageUrl(home.hero_image, fallbackHeroImage);
  const trackRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const offsetRef = useRef(0);
  const targetRef = useRef(0);
  const rafRef = useRef(0);
  const dragRef = useRef({
    active: false,
    startX: 0,
    startOffset: 0,
    lastX: 0,
    lastT: 0,
    velocity: 0,
    moved: false,
  });
  const [index, setIndex] = useState(0);
  const [maxIndex, setMaxIndex] = useState(0);
  const [popupOpen, setPopupOpen] = useState(false);
  const [popupStart, setPopupStart] = useState(0);

  const tiktokVideos = useMemo(
    () =>
      reviews
        .map((review) => reviewTikTok(review))
        .filter((item): item is TikTokItem => Boolean(item)),
    [reviews],
  );

  const getMetrics = useCallback(() => {
    const track = trackRef.current;
    const viewport = viewportRef.current;
    const card = track?.querySelector<HTMLElement>("[data-review-card]");
    if (!track || !viewport || !card) {
      return { cardWidth: 0, maxOffset: 0, maxIdx: 0, step: 0 };
    }
    const cardWidth = card.offsetWidth;
    const step = cardWidth + GAP;
    const maxOffset = Math.max(0, track.scrollWidth - viewport.clientWidth);
    const maxIdx = step > 0 ? Math.max(0, Math.round(maxOffset / step)) : 0;
    return { cardWidth, maxOffset, maxIdx, step };
  }, []);

  const applyOffset = useCallback(
    (value: number) => {
      const { maxOffset } = getMetrics();
      const next = Math.max(0, Math.min(maxOffset, value));
      offsetRef.current = next;
      if (trackRef.current) {
        trackRef.current.style.transform = `translate3d(${-next}px, 0, 0)`;
      }
      return next;
    },
    [getMetrics],
  );

  const animateTo = useCallback(
    (to: number, duration = 520) => {
      cancelAnimationFrame(rafRef.current);
      const { maxOffset, step } = getMetrics();
      const clamped = Math.max(0, Math.min(maxOffset, to));
      targetRef.current = clamped;
      const from = offsetRef.current;
      const start = performance.now();

      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / duration);
        const eased = easeOutCubic(t);
        applyOffset(from + (clamped - from) * eased);
        if (t < 1) {
          rafRef.current = requestAnimationFrame(tick);
        } else {
          const idx = step ? Math.round(clamped / step) : 0;
          setIndex(idx);
        }
      };
      rafRef.current = requestAnimationFrame(tick);
    },
    [applyOffset, getMetrics],
  );

  const goTo = useCallback(
    (nextIndex: number) => {
      const { step, maxIdx, maxOffset } = getMetrics();
      const idx = Math.max(0, Math.min(maxIdx, nextIndex));
      setIndex(idx);
      const to = idx >= maxIdx ? maxOffset : idx * step;
      animateTo(to);
    },
    [animateTo, getMetrics],
  );

  const measure = useCallback(() => {
    const { maxIdx } = getMetrics();
    setMaxIndex(maxIdx);
    applyOffset(offsetRef.current);
  }, [applyOffset, getMetrics]);

  useEffect(() => {
    measure();
    const onResize = () => measure();
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      cancelAnimationFrame(rafRef.current);
    };
  }, [measure]);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    const onPointerDown = (e: PointerEvent) => {
      // Don't start slider drag when pressing TikTok play controls
      const target = e.target as HTMLElement | null;
      if (target?.closest("[data-tiktok-play]")) return;

      cancelAnimationFrame(rafRef.current);
      dragRef.current = {
        active: true,
        startX: e.clientX,
        startOffset: offsetRef.current,
        lastX: e.clientX,
        lastT: performance.now(),
        velocity: 0,
        moved: false,
      };
      viewport.setPointerCapture(e.pointerId);
      viewport.classList.add("cursor-grabbing");
      viewport.classList.remove("cursor-grab");
    };

    const onPointerMove = (e: PointerEvent) => {
      const d = dragRef.current;
      if (!d.active) return;
      const dx = e.clientX - d.startX;
      if (Math.abs(dx) > 4) d.moved = true;
      applyOffset(d.startOffset - dx);

      const now = performance.now();
      const dt = Math.max(8, now - d.lastT);
      d.velocity = ((e.clientX - d.lastX) / dt) * 18;
      d.lastX = e.clientX;
      d.lastT = now;
    };

    const endDrag = (e: PointerEvent) => {
      const d = dragRef.current;
      if (!d.active) return;
      d.active = false;
      try {
        viewport.releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }
      viewport.classList.remove("cursor-grabbing");
      viewport.classList.add("cursor-grab");

      const { step, maxOffset, maxIdx } = getMetrics();
      let next = offsetRef.current - d.velocity * 12;
      next = Math.max(0, Math.min(maxOffset, next));
      let snapped = step ? Math.round(next / step) * step : next;
      snapped = Math.max(0, Math.min(maxOffset, snapped));
      if (step && Math.round(snapped / step) >= maxIdx) snapped = maxOffset;
      animateTo(snapped, 480);
      if (step) setIndex(Math.min(maxIdx, Math.round(snapped / step)));
    };

    const onClickCapture = (e: MouseEvent) => {
      if (dragRef.current.moved) {
        e.preventDefault();
        e.stopPropagation();
        dragRef.current.moved = false;
      }
    };

    viewport.addEventListener("pointerdown", onPointerDown);
    viewport.addEventListener("pointermove", onPointerMove);
    viewport.addEventListener("pointerup", endDrag);
    viewport.addEventListener("pointercancel", endDrag);
    viewport.addEventListener("click", onClickCapture, true);

    return () => {
      viewport.removeEventListener("pointerdown", onPointerDown);
      viewport.removeEventListener("pointermove", onPointerMove);
      viewport.removeEventListener("pointerup", endDrag);
      viewport.removeEventListener("pointercancel", endDrag);
      viewport.removeEventListener("click", onClickCapture, true);
    };
  }, [animateTo, applyOffset, getMetrics]);

  useEffect(() => {
    if (!popupOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPopupOpen(false);
      if (e.key === "ArrowRight") {
        setPopupStart((v) => Math.min(Math.max(0, tiktokVideos.length - 1), v + 1));
      }
      if (e.key === "ArrowLeft") {
        setPopupStart((v) => Math.max(0, v - 1));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [popupOpen, tiktokVideos.length]);

  const openTikTokPopup = (reviewIndex: number) => {
    const review = reviews[reviewIndex];
    if (!review) return;
    const url = (review.tiktok_url || "").trim();
    if (!url) return;

    const start = Math.max(
      0,
      tiktokVideos.findIndex((item) => item.url === url && item.name === review.name),
    );
    setPopupStart(start >= 0 ? start : 0);
    setPopupOpen(true);
  };

  const activeVideo = tiktokVideos[popupStart] || null;

  const canPrevPopup = popupStart > 0;
  const canNextPopup = popupStart < Math.max(0, tiktokVideos.length - 1);

  return (
    <section className="relative overflow-hidden pt-14 pb-10 sm:pt-16 sm:pb-12">
      <div className="absolute inset-0">
        <AiImage src={bgImage} alt="" className="h-full w-full" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(10,40,50,0.28)_0%,rgba(10,40,50,0.18)_45%,rgba(10,40,50,0.42)_100%)]" />
      </div>

      <div className="relative">
        <div className="mx-auto mb-7 flex w-[min(1240px,calc(100%-2rem))] items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold tracking-[0.16em] text-white/80 uppercase">
              Tripadvisor
            </p>
            <h2 className="mt-1 font-[family-name:var(--font-display)] text-2xl font-bold text-white sm:text-3xl">
              {reviewsTitle}
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => goTo(index - 1)}
              disabled={index <= 0}
              aria-label="Previous reviews"
              className="grid h-10 w-10 place-items-center rounded-full border border-white/35 bg-white/15 text-white backdrop-blur transition hover:bg-white/25 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => goTo(index + 1)}
              disabled={index >= maxIndex}
              aria-label="Next reviews"
              className="grid h-10 w-10 place-items-center rounded-full border border-white/35 bg-white/15 text-white backdrop-blur transition hover:bg-white/25 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div
          ref={viewportRef}
          className="cursor-grab touch-pan-y overflow-hidden pb-4 select-none"
        >
          <div
            ref={trackRef}
            className="flex w-max will-change-transform"
            style={{
              gap: GAP,
              transform: "translate3d(0,0,0)",
              paddingInline: "max(1rem, calc((100vw - 1240px) / 2 + 1rem))",
            }}
          >
            {reviews.map((review, reviewIndex) => {
              const hasVideo = Boolean((review.tiktok_url || "").trim());

              return (
                <article
                  key={`${review.name}-${reviewIndex}`}
                  data-review-card
                  className="flex w-[min(420px,85vw)] shrink-0 overflow-hidden rounded-[22px] bg-white shadow-[0_16px_40px_rgba(0,0,0,0.18)]"
                >
                  <div className="flex min-w-0 flex-1 flex-col p-4 sm:p-5">
                    <div className="flex items-center gap-3">
                      <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full bg-[#d7e8ea] ring-2 ring-white">
                        <AiImage
                          src={
                            review.image
                              ? homeImageUrl(review.image)
                              : aiImage(
                                  `portrait headshot traveler ${review.name} friendly smile soft studio light`,
                                  { width: 160, height: 160, seed: 850 + reviewIndex },
                                )
                          }
                          alt={review.name}
                          className="h-full w-full"
                        />
                      </div>
                      <div className="min-w-0">
                        <h3 className="truncate text-sm font-bold text-[#1c2b33]">
                          {review.name}
                        </h3>
                        <p className="text-xs text-muted">{review.date}</p>
                      </div>
                    </div>

                    <div className="mt-3 flex items-center gap-1.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <span
                          key={i}
                          className={`h-2.5 w-2.5 rounded-full ${
                            i < (review.rating || 5) ? "bg-[#00aa6c]" : "bg-[#d7e2e7]"
                          }`}
                        />
                      ))}
                    </div>

                    <p className="mt-3 line-clamp-6 text-[13px] leading-relaxed text-[#4a5a63] sm:text-sm">
                      {review.text}
                    </p>
                  </div>

                  <div className="relative w-[38%] shrink-0 overflow-hidden bg-[#e8f2f4]">
                    <AiImage
                      src={
                        review.image
                          ? homeImageUrl(review.image)
                          : aiImage(
                              `Ha Long Bay cruise travel photo guest experience ${review.name}`,
                              {
                                width: 420,
                                height: 560,
                                seed: 801 + reviewIndex,
                              },
                            )
                      }
                      alt=""
                      className="pointer-events-none h-full min-h-[220px] w-full"
                    />
                    <span className="pointer-events-none absolute top-2.5 right-2.5 grid h-7 w-7 place-items-center rounded-full bg-[#00aa6c] text-[10px] font-black text-white shadow">
                      TA
                    </span>
                    {hasVideo ? (
                      <button
                        type="button"
                        data-tiktok-play
                        aria-label={`Play TikTok review by ${review.name}`}
                        onClick={() => openTikTokPopup(reviewIndex)}
                        className="absolute inset-0 z-10 grid cursor-pointer place-items-center transition hover:bg-black/15"
                      >
                        <span className="grid h-10 w-10 place-items-center rounded-full bg-accent text-white shadow-lg">
                          <Play className="h-4 w-4 fill-current" strokeWidth={0} />
                        </span>
                      </button>
                    ) : (
                      <span className="pointer-events-none absolute inset-0 grid place-items-center opacity-40">
                        <span className="grid h-10 w-10 place-items-center rounded-full bg-accent/70 text-white shadow-lg">
                          <Play className="h-4 w-4 fill-current" strokeWidth={0} />
                        </span>
                      </span>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>

      {popupOpen && tiktokVideos.length > 0 ? (
        <div
          className="fixed inset-0 z-[100] bg-black/75 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label="TikTok reviews"
          onClick={() => setPopupOpen(false)}
        >
          <button
            type="button"
            aria-label="Close TikTok popup"
            onClick={() => setPopupOpen(false)}
            className="absolute top-4 right-4 z-[110] grid h-10 w-10 place-items-center rounded-md bg-white text-black shadow-lg transition hover:bg-white/90 sm:top-6 sm:right-6"
          >
            <X className="h-5 w-5" strokeWidth={2.5} />
          </button>

          <div
            className="flex h-full w-full items-center justify-center px-3 py-16 sm:px-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative flex w-full max-w-[420px] items-center gap-3 sm:gap-4">
              {tiktokVideos.length > 1 ? (
                <button
                  type="button"
                  aria-label="Previous TikTok"
                  disabled={!canPrevPopup}
                  onClick={() => setPopupStart((v) => Math.max(0, v - 1))}
                  className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-white/30 bg-white/10 text-white backdrop-blur transition hover:bg-white/20 disabled:opacity-30"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
              ) : null}

              {activeVideo ? (
                <div
                  key={`${activeVideo.url}-${popupStart}`}
                  className="w-full max-w-[360px] overflow-hidden rounded-2xl bg-black shadow-[0_20px_60px_rgba(0,0,0,0.45)]"
                >
                  {activeVideo.embed ? (
                    <iframe
                      src={`${activeVideo.embed}?lang=en`}
                      title={`TikTok — ${activeVideo.name}`}
                      className="aspect-[9/16] w-full bg-black"
                      allow="encrypted-media; fullscreen; accelerometer; autoplay; clipboard-write; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  ) : (
                    <div className="flex aspect-[9/16] flex-col items-center justify-center gap-4 bg-[#111] px-5 text-center">
                      <p className="text-sm text-white/80">
                        Cannot embed this TikTok link.
                      </p>
                      <a
                        href={activeVideo.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-10 items-center justify-center rounded-full bg-accent px-4 text-sm font-semibold text-white"
                      >
                        Open on TikTok
                      </a>
                    </div>
                  )}
                </div>
              ) : null}

              {tiktokVideos.length > 1 ? (
                <button
                  type="button"
                  aria-label="Next TikTok"
                  disabled={!canNextPopup}
                  onClick={() =>
                    setPopupStart((v) =>
                      Math.min(Math.max(0, tiktokVideos.length - 1), v + 1),
                    )
                  }
                  className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-white/30 bg-white/10 text-white backdrop-blur transition hover:bg-white/20 disabled:opacity-30"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              ) : null}
            </div>
          </div>

          {tiktokVideos.length > 1 ? (
            <div className="pointer-events-none absolute bottom-6 left-1/2 flex -translate-x-1/2 items-center gap-1.5 sm:bottom-8">
              {tiktokVideos.map((_, i) => (
                <span
                  key={i}
                  className={`h-1 rounded-full transition ${
                    i === popupStart ? "w-6 bg-white" : "w-2 bg-white/35"
                  }`}
                />
              ))}
            </div>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
