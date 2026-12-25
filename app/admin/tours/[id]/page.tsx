"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Pencil } from "lucide-react";
import { AdminGuard } from "@/components/admin/AdminGuard";
import { getMediaUrl, getTour, type Tour } from "@/lib/admin-api";

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-[var(--line)] bg-white p-5 shadow-[0_8px_24px_rgba(13,58,77,0.05)]">
      <h2 className="mb-3 text-base font-bold text-brand-deep">{title}</h2>
      {children}
    </section>
  );
}

function ChipList({ items }: { items?: string[] | null }) {
  if (!items?.length) return <p className="text-sm text-muted">—</p>;
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((item) => (
        <span
          key={item}
          className="rounded-full bg-[#f7fbfc] px-2.5 py-1 text-xs font-medium text-brand-deep"
        >
          {item}
        </span>
      ))}
    </div>
  );
}

function BulletList({ items }: { items?: string[] | null }) {
  if (!items?.length) return <p className="text-sm text-muted">—</p>;
  return (
    <ul className="space-y-1.5 text-sm text-muted">
      {items.map((item) => (
        <li key={item}>• {item}</li>
      ))}
    </ul>
  );
}

export default function AdminTourDetailPage() {
  const params = useParams<{ id: string }>();
  const [tour, setTour] = useState<Tour | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await getTour(params.id);
        if (!active) return;
        setTour(res.tour);
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Failed to load tour");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [params.id]);

  return (
    <AdminGuard>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold text-brand-deep">
              Tour detail
            </h1>
            <p className="mt-1 text-sm text-muted">
              {tour ? tour.name : "View tour information"}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/admin/tours"
              className="rounded-full border border-[var(--line)] px-4 py-2 text-sm font-semibold"
            >
              Back to list
            </Link>
            {tour && (
              <Link
                href={`/admin/tours/${tour.id}/edit`}
                className="btn-accent inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm"
              >
                <Pencil className="h-4 w-4" /> Edit
              </Link>
            )}
          </div>
        </div>

        {loading && <p className="text-sm text-muted">Loading tour…</p>}
        {error && (
          <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600">
            {error}
          </p>
        )}

        {tour && (
          <div className="space-y-4">
            <Section title="Overview">
              <div className="grid gap-4 md:grid-cols-[200px_1fr]">
                <div className="overflow-hidden rounded-xl border border-[var(--line)] bg-[#f7fbfc]">
                  {tour.cover_image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={getMediaUrl(tour.cover_image)}
                      alt={tour.name}
                      className="aspect-[4/3] w-full object-cover"
                    />
                  ) : (
                    <div className="grid aspect-[4/3] place-items-center text-xs text-muted">
                      No cover
                    </div>
                  )}
                </div>
                <div className="space-y-2 text-sm">
                  <p className="text-lg font-bold text-brand-deep">{tour.name}</p>
                  <p className="text-muted">/{tour.slug}</p>
                  <div className="grid gap-2 sm:grid-cols-2">
                    <p>
                      <span className="font-semibold text-brand-deep">Bay:</span>{" "}
                      {tour.bay}
                    </p>
                    <p>
                      <span className="font-semibold text-brand-deep">Price:</span>{" "}
                      {tour.price == null ? "Updating" : `$${tour.price}`}
                    </p>
                    <p>
                      <span className="font-semibold text-brand-deep">Duration:</span>{" "}
                      {tour.duration}
                    </p>
                    <p>
                      <span className="font-semibold text-brand-deep">Category:</span>{" "}
                      {tour.category}
                    </p>
                    <p>
                      <span className="font-semibold text-brand-deep">Rating:</span>{" "}
                      {tour.rating}/5
                    </p>
                    <p>
                      <span className="font-semibold text-brand-deep">Status:</span>{" "}
                      {tour.is_published ? "Published" : "Draft"}
                    </p>
                    <p>
                      <span className="font-semibold text-brand-deep">Cabins:</span>{" "}
                      {tour.cabins}
                    </p>
                    <p>
                      <span className="font-semibold text-brand-deep">Reviews:</span>{" "}
                      {tour.reviews}
                    </p>
                    <p className="sm:col-span-2">
                      <span className="font-semibold text-brand-deep">Pickup:</span>{" "}
                      {tour.pickup || "—"}
                    </p>
                    <p className="sm:col-span-2">
                      <span className="font-semibold text-brand-deep">Sea route:</span>{" "}
                      {tour.sea_route || "—"}
                    </p>
                  </div>
                </div>
              </div>
              {tour.overview && (
                <p className="mt-4 text-sm leading-relaxed text-muted">{tour.overview}</p>
              )}
              {tour.map_image && (
                <div className="mt-4">
                  <p className="mb-2 text-sm font-semibold text-brand-deep">Travel map</p>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={getMediaUrl(tour.map_image)}
                    alt="Cruise travel map"
                    className="max-h-72 w-full rounded-xl border border-[var(--line)] object-contain bg-[#f7fbfc]"
                  />
                </div>
              )}
            </Section>

            {(tour.gallery_images?.length || 0) > 0 && (
              <Section title={`Gallery (${tour.gallery_images.length})`}>
                <div className="flex flex-wrap gap-2">
                  {tour.gallery_images.map((src, i) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      key={`${src}-${i}`}
                      src={getMediaUrl(src)}
                      alt={`Gallery ${i + 1}`}
                      className="h-20 w-20 rounded-lg border border-[var(--line)] object-cover"
                    />
                  ))}
                </div>
              </Section>
            )}

            <div className="grid gap-4 lg:grid-cols-2">
              <Section title="Types">
                <ChipList items={tour.types} />
              </Section>
              <Section title="Activities">
                <ChipList items={tour.activities} />
              </Section>
              <Section title="Amenities">
                <ChipList items={tour.amenities} />
              </Section>
              <Section title="Facilities">
                <ChipList items={tour.facilities} />
              </Section>
            </div>

            <div className="grid gap-4 lg:grid-cols-3">
              <Section title="Highlights">
                <BulletList items={tour.highlights} />
              </Section>
              <Section title="Included">
                <BulletList items={tour.included} />
              </Section>
              <Section title="Excluded">
                <BulletList items={tour.excluded} />
              </Section>
            </div>

            <Section title="Rooms">
              {(tour.rooms?.length || 0) === 0 ? (
                <p className="text-sm text-muted">—</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full text-left text-sm">
                    <thead className="text-xs uppercase text-muted">
                      <tr>
                        <th className="py-2 pr-3 font-semibold">Name</th>
                        <th className="py-2 pr-3 font-semibold">Pax</th>
                        <th className="py-2 pr-3 font-semibold">Size</th>
                        <th className="py-2 pr-3 font-semibold">Feature</th>
                        <th className="py-2 font-semibold">Price</th>
                      </tr>
                    </thead>
                    <tbody>
                      {tour.rooms.map((room) => (
                        <tr key={room.id} className="border-t border-[var(--line)]">
                          <td className="py-2 pr-3 font-semibold text-brand-deep">
                            {room.name}
                          </td>
                          <td className="py-2 pr-3 text-muted">{room.pax}</td>
                          <td className="py-2 pr-3 text-muted">{room.size}</td>
                          <td className="py-2 pr-3 text-muted">{room.feature}</td>
                          <td className="py-2 font-semibold text-accent">${room.price}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Section>

            {(
              tour.duration === "Day tour"
                ? ([["Day itinerary", tour.itinerary_2d1n]] as const)
                : ([
                    ["Itinerary 2D1N", tour.itinerary_2d1n],
                    ["Itinerary 3D2N", tour.itinerary_3d2n],
                  ] as const)
            ).map(([title, days]) => (
              <Section key={title} title={title}>
                {(days?.length || 0) === 0 ? (
                  <p className="text-sm text-muted">—</p>
                ) : (
                  <div className="space-y-3">
                    {days.map((day, i) => (
                      <div key={`${day.title}-${i}`} className="rounded-xl bg-[#f7fbfc] p-3">
                        <p className="mb-1 text-sm font-bold text-brand-deep">{day.title}</p>
                        <ul className="space-y-1 text-sm text-muted">
                          {(day.items || []).map((item, j) => (
                            <li key={`${i}-${j}`}>• {item}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                )}
              </Section>
            ))}

            <Section title="FAQs">
              {(tour.faqs?.length || 0) === 0 ? (
                <p className="text-sm text-muted">—</p>
              ) : (
                <div className="space-y-3">
                  {tour.faqs.map((faq, i) => (
                    <div key={`${faq.q}-${i}`} className="rounded-xl bg-[#f7fbfc] p-3">
                      <p className="text-sm font-bold text-brand-deep">{faq.q}</p>
                      <p className="mt-1 text-sm text-muted">{faq.a}</p>
                    </div>
                  ))}
                </div>
              )}
            </Section>
          </div>
        )}
      </div>
    </AdminGuard>
  );
}
