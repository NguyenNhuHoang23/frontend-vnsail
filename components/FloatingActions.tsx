"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Phone } from "lucide-react";
import { useContactSettings } from "@/components/ContactProvider";
import { telHref, whatsappHref } from "@/lib/contact-api";

const RING_SIZE = 52;
const STROKE = 2.5;
const RADIUS = (RING_SIZE - STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden fill="currentColor">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.435 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" />
    </svg>
  );
}

export function FloatingActions() {
  const pathname = usePathname();
  const { contact } = useContactSettings();
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(false);
  const isAdmin = pathname?.startsWith("/admin");

  const phone = contact.phone;
  const wa = whatsappHref(contact.whatsapp || contact.phone);
  const call = telHref(phone);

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
    <div className="fixed right-4 bottom-4 z-50 flex flex-col items-center gap-3 sm:right-5 sm:bottom-5">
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
        href={wa}
        target="_blank"
        rel="noreferrer"
        aria-label="Chat on WhatsApp"
        className="group relative grid h-[58px] w-[58px] place-items-center rounded-full"
      >
        <span
          className="pointer-events-none absolute inset-0 rounded-full bg-[#25D366]/15"
          aria-hidden
        />
        <span className="relative grid h-12 w-12 place-items-center rounded-full bg-[#25D366] text-white shadow-[0_6px_16px_rgba(37,211,102,0.4)] transition group-hover:scale-105">
          <WhatsAppIcon className="h-[26px] w-[26px]" />
        </span>
        <span className="absolute top-0.5 right-0.5 h-2.5 w-2.5 rounded-full bg-[#7CFF4B] ring-2 ring-white" />
      </a>

      {phone ? (
        <a
          href={call}
          aria-label={`Call ${phone}`}
          className="group relative grid h-[58px] w-[58px] place-items-center rounded-full"
        >
          <span
            className="pointer-events-none absolute inset-0 rounded-full bg-[#2b98ba]/18"
            aria-hidden
          />
          <span
            className="pointer-events-none absolute inset-[5px] rounded-full bg-[#2b98ba]/12"
            aria-hidden
          />
          <span className="relative grid h-11 w-11 place-items-center rounded-full bg-accent text-white shadow-[0_6px_16px_rgba(43,152,186,0.35)] transition group-hover:scale-105">
            <Phone className="h-5 w-5" fill="currentColor" strokeWidth={0} />
          </span>
          <span className="absolute top-1 right-1 h-2.5 w-2.5 rounded-full bg-[#7CFF4B] ring-2 ring-white" />
        </a>
      ) : null}
    </div>
  );
}
