"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

type Variant = "up" | "down" | "left" | "right" | "fade" | "scale";

type Props = {
  children: ReactNode;
  className?: string;
  variant?: Variant;
  delay?: number;
  once?: boolean;
};

export function ScrollReveal({
  children,
  className = "",
  variant = "up",
  delay = 0,
  once = true,
}: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    let cancelled = false;
    let shown = false;

    const show = () => {
      if (shown || cancelled) return;
      shown = true;
      // Paint hidden state first, then reveal
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (!cancelled) setVisible(true);
        });
      });
    };

    // Fallback: if IO never fires, still show after a short wait
    const fallback = window.setTimeout(show, 1800);

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting || entry.intersectionRatio > 0) {
            window.clearTimeout(fallback);
            show();
            if (once) observer.unobserve(el);
          } else if (!once) {
            shown = false;
            setVisible(false);
          }
        });
      },
      { threshold: [0, 0.08, 0.2], rootMargin: "0px 0px -10% 0px" },
    );

    observer.observe(el);

    return () => {
      cancelled = true;
      window.clearTimeout(fallback);
      observer.disconnect();
    };
  }, [once]);

  return (
    <div
      ref={ref}
      className={`scroll-reveal scroll-reveal--${variant}${visible ? " is-inview" : ""} ${className}`}
      style={{ ["--reveal-delay" as string]: `${delay}ms` }}
    >
      {children}
    </div>
  );
}
