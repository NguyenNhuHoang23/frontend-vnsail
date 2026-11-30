"use client";

import { AiImage } from "@/components/AiImage";
import { useHomeSettings } from "@/components/HomeProvider";
import { homeImageUrl } from "@/lib/home-api";
import { aiImage } from "@/lib/pollinations";

const FALLBACKS = [
  "/img/destinationBg32.webp",
  "/img/image_1863.webp",
  "/img/destinationBg.webp",
];

export function Packages() {
  const { home } = useHomeSettings();
  const section = home.sections.packages || {};
  const packages = home.packages?.length ? home.packages : [];

  if (!packages.length) return null;

  const cover = (index: number, title: string, image: string | null) => {
    if (image) return homeImageUrl(image);
    return (
      aiImage(`${title} Vietnam travel package Ha Long Bay`, {
        width: index === 0 ? 1200 : 900,
        height: index === 0 ? 900 : 560,
        seed: 501 + index,
      }) || FALLBACKS[index % FALLBACKS.length]
    );
  };

  return (
    <section id="packages" className="pb-10 sm:pb-12">
      <div className="container-page">
        <div className="mb-5 flex flex-col gap-4 sm:mb-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <h2 className="font-[family-name:var(--font-display)] text-2xl font-semibold text-brand sm:text-3xl">
              {section.title || "Package tour"}
            </h2>
            {section.description ? (
              <p className="mt-2 text-sm text-muted sm:text-base">{section.description}</p>
            ) : null}
          </div>
          <a href="#contact" className="btn-accent inline-flex px-5 py-2.5 text-sm">
            {section.cta || "Contact Now"}
          </a>
        </div>

        <div className="grid gap-4 md:grid-cols-[1.4fr_1fr]">
          <article className="group relative min-h-[22rem] overflow-hidden rounded-2xl sm:min-h-[26rem]">
            <AiImage
              src={cover(0, packages[0].title, packages[0].image)}
              alt={packages[0].title}
              className="absolute inset-0 h-full w-full transition duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
              <h3 className="text-2xl font-bold text-white sm:text-3xl">{packages[0].title}</h3>
              <a href="#contact" className="btn-accent mt-4 inline-flex px-5 py-2.5 text-sm">
                Chat with us
              </a>
            </div>
          </article>

          <div className="grid gap-4">
            {packages.slice(1).map((item, index) => (
              <article
                key={`${item.title}-${index}`}
                className="group relative min-h-[10.5rem] overflow-hidden rounded-2xl sm:min-h-[12.25rem]"
              >
                <AiImage
                  src={cover(index + 1, item.title, item.image)}
                  alt={item.title}
                  className="absolute inset-0 h-full w-full transition duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-5">
                  <h3 className="text-lg font-bold text-white">{item.title}</h3>
                  <a
                    href="#contact"
                    className="mt-2 inline-flex text-sm font-semibold text-white/90 hover:text-white"
                  >
                    Chat with us →
                  </a>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
