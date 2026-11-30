"use client";

import { HeartHandshake, ThumbsUp, Ticket } from "lucide-react";
import { useHomeSettings } from "@/components/HomeProvider";

const ICONS = [ThumbsUp, Ticket, HeartHandshake];

export function TrustBar() {
  const { home } = useHomeSettings();
  const items = home.trust_items?.length
    ? home.trust_items
    : [
        "Money Back Guarantee",
        "Best Price Guaranteed",
        "Customizable By Local Experts",
      ];

  return (
    <section className="relative z-10 border-b border-black/5 bg-[#f5f7f8]">
      <div className="mx-auto grid w-[min(1240px,calc(100%-2rem))] gap-4 py-4 sm:grid-cols-3 sm:gap-8 sm:py-[18px]">
        {items.map((title, index) => {
          const Icon = ICONS[index % ICONS.length];
          return (
            <div
              key={`${title}-${index}`}
              className="flex items-center justify-center gap-3 text-[#1c2b33] sm:justify-start"
            >
              <span className="grid h-9 w-9 shrink-0 place-items-center text-[#ff6a2b]">
                <Icon className="h-6 w-6" strokeWidth={1.8} />
              </span>
              <p className="text-sm font-semibold sm:text-[15px]">{title}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
