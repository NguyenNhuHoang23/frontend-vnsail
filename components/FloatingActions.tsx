"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Phone } from "lucide-react";
import { useContactSettings } from "@/components/ContactProvider";
import { whatsappHref } from "@/lib/contact-api";

const RING_SIZE = 52;
const STROKE = 2.5;
const RADIUS = (RING_SIZE - STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function FloatingActions() {
  const pathname = usePathname();
  const { contact } = useContactSettings();
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(false);
  const isAdmin = pathname?.startsWith("/admin");

  useEffect(() => {
    if (isAdmin) return;
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const next = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      setProgress(next);
      setVisible(window.scrollY > 180);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [isAdmin]);

  if (isAdmin) return null;

  return (
    <div className="fixed right-4 bottom-4 z-50 flex flex-col items-center gap-3">
      <button
        type="button"
        aria-label="Back to top"
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        className={`relative grid h-[52px] w-[52px] place-items-center transition duration-300 ${
          visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-2 opacity-0"
        }`}
      >
        <svg
          width={RING_SIZE}
          height={RING_SIZE}
          viewBox={`0 0 ${RING_SIZE} ${RING_SIZE}`}
          className="absolute inset-0 -rotate-90"
          aria-hidden
        >
          <circle
            cx={RING_SIZE / 2}
            cy={RING_SIZE / 2}
            r={RADIUS}
            fill="none"
            stroke="rgba(43,152,186,0.18)"
            strokeWidth={STROKE}
          />
          <circle
            cx={RING_SIZE / 2}
            cy={RING_SIZE / 2}
            r={RADIUS}
            fill="none"
            stroke="#2b98ba"
            strokeWidth={STROKE}
            strokeLinecap="round"
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={CIRCUMFERENCE * (1 - progress)}
            className="transition-[stroke-dashoffset] duration-150 ease-out"
          />
        </svg>
        <span className="relative text-accent" aria-hidden>
          <svg viewBox="0 0 24 24" className="h-7 w-7">
            <path
              fill="currentColor"
              d="M12 3C12 3 6.5 9.4 6.5 13.2a5.5 5.5 0 0 0 11 0C17.5 9.4 12 3 12 3z"
            />
          </svg>
        </span>
      </button>

      <a
        href={whatsappHref(contact.whatsapp || contact.phone)}
        target="_blank"
        rel="noreferrer"
        aria-label="Chat on WhatsApp"
        className="relative grid h-[58px] w-[58px] place-items-center rounded-full bg-[#e8eef1]"
      >
        <span className="grid h-11 w-11 place-items-center rounded-full bg-accent text-white shadow-[0_6px_16px_rgba(43,152,186,0.35)]">
          <span className="relative">
            <Phone className="h-5 w-5" fill="currentColor" strokeWidth={0} />
          </span>
        </span>
        <span className="absolute top-1 right-1 h-2.5 w-2.5 rounded-full bg-[#7CFF4B] ring-2 ring-white" />
      </a>
    </div>
  );
}
