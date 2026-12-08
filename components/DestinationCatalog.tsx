"use client";

import { useMemo, useState, type ReactNode } from "react";
import {
  ChevronDown,
  Clock,
  RotateCcw,
  SlidersHorizontal,
  Star,
} from "lucide-react";
import { CruiseListCard } from "@/components/CruiseListCard";
import {
  cruiseFilterMeta,
  PRICE_MAX,
  PRICE_MIN,
} from "@/data/cruises";
import type { CatalogTour } from "@/lib/tours-api";

type SortKey = "latest" | "price-asc" | "price-desc" | "rating-desc";

const PAGE_SIZE = 8;

type Props = {
  cruises: CatalogTour[];
  destinationName: string;
};

function Pill({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
        active
          ? "border-accent bg-accent text-white"
          : "border-[var(--line)] bg-white text-brand-deep hover:border-accent/40 hover:bg-[#f3fafc]"
      }`}
    >
      {children}
    </button>
  );
}

export function DestinationCatalog({ cruises, destinationName }: Props) {
  const [durations, setDurations] = useState<string[]>([]);
  const [category, setCategory] = useState<"all" | "best-seller" | "package">("all");
  const [priceMin, setPriceMin] = useState(PRICE_MIN);
  const [priceMax, setPriceMax] = useState(PRICE_MAX);
  const [minRating, setMinRating] = useState(0);
  const [types, setTypes] = useState<string[]>(["All"]);
  const [activities, setActivities] = useState<string[]>([]);
  const [facilities, setFacilities] = useState<string[]>([]);
  const [sort, setSort] = useState<SortKey>("latest");
  const [page, setPage] = useState(1);
  const [mobileFilters, setMobileFilters] = useState(false);

  const filtered = useMemo(() => {
    let list = [...cruises];

    if (durations.length) {
      list = list.filter((c) => durations.includes(c.duration));
    }

    if (category !== "all") {
      list = list.filter((c) => c.category === category);
    }

    list = list.filter((c) => {
      const price = c.price ?? PRICE_MIN;
      return price >= priceMin && price <= priceMax;
    });

    if (minRating > 0) {
      list = list.filter((c) => c.rating >= minRating);
    }

    const selectedTypes = types.filter((t) => t !== "All");
    if (selectedTypes.length) {
      list = list.filter((c) => selectedTypes.some((t) => c.types.includes(t)));
    }

    if (activities.length) {
      list = list.filter((c) => activities.some((a) => c.activities.includes(a)));
    }

    if (facilities.length) {
      list = list.filter((c) =>
        facilities.some(
          (f) =>
            (c.facilities || []).includes(f) ||
            (c.amenities || []).includes(f),
        ),
      );
    }

    list.sort((a, b) => {
      if (sort === "price-asc") return (a.price ?? 9999) - (b.price ?? 9999);
      if (sort === "price-desc") return (b.price ?? 0) - (a.price ?? 0);
      if (sort === "rating-desc") return b.rating - a.rating;
      return b.seed - a.seed;
    });

    return list;
  }, [
    cruises,
    durations,
    category,
    priceMin,
    priceMax,
    minRating,
    types,
    activities,
    facilities,
    sort,
  ]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageItems = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const priceSpan = PRICE_MAX - PRICE_MIN;
  const rangeLeft = ((priceMin - PRICE_MIN) / priceSpan) * 100;
  const rangeRight = ((PRICE_MAX - priceMax) / priceSpan) * 100;

  const toggle = (
    value: string,
    list: string[],
    setList: (next: string[]) => void,
    exclusiveAll = false,
  ) => {
    setPage(1);
    if (exclusiveAll && value === "All") {
      setList(["All"]);
      return;
    }
    const withoutAll = list.filter((v) => v !== "All");
    if (list.includes(value)) {
      const next = withoutAll.filter((v) => v !== value);
      setList(next.length ? next : exclusiveAll ? ["All"] : []);
    } else {
      setList(exclusiveAll ? [...withoutAll, value] : [...list, value]);
    }
  };

  const clearAll = () => {
    setDurations([]);
    setCategory("all");
    setPriceMin(PRICE_MIN);
    setPriceMax(PRICE_MAX);
    setMinRating(0);
    setTypes(["All"]);
    setActivities([]);
    setFacilities([]);
    setSort("latest");
    setPage(1);
  };

  const filters = (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-base font-bold text-brand-deep">Filter by</h2>
        <button
          type="button"
          onClick={clearAll}
          className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:text-accent-hover"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Clear all
        </button>
      </div>

      <div>
        <p className="mb-2.5 text-sm font-semibold text-brand-deep">Duration</p>
        <div className="flex flex-wrap gap-2">
          {cruiseFilterMeta.durations.map((item) => (
            <Pill
              key={item}
              active={durations.includes(item)}
              onClick={() => toggle(item, durations, setDurations)}
            >
              <Clock className="h-3.5 w-3.5" />
              {item}
            </Pill>
          ))}
        </div>
      </div>

      <div>
        <p className="mb-2.5 text-sm font-semibold text-brand-deep">Category</p>
        <div className="flex flex-wrap gap-2">
          <Pill
            active={category === "best-seller"}
            onClick={() => {
              setCategory(category === "best-seller" ? "all" : "best-seller");
              setPage(1);
            }}
          >
            Best seller
          </Pill>
          <Pill
            active={category === "package"}
            onClick={() => {
              setCategory(category === "package" ? "all" : "package");
              setPage(1);
            }}
          >
            Package tour
          </Pill>
        </div>
      </div>

      <div>
        <div className="mb-3 flex items-center justify-between gap-2">
          <p className="text-sm font-semibold text-brand-deep">Price</p>
          <p className="text-xs font-semibold text-accent">
            ${priceMin} – ${priceMax}
          </p>
        </div>
        <div className="price-slider mt-2 mb-1">
          <div className="price-slider__rail" />
          <div
            className="price-slider__fill"
            style={{ left: `${rangeLeft}%`, right: `${rangeRight}%` }}
          />
          <input
            type="range"
            min={PRICE_MIN}
            max={PRICE_MAX}
            step={5}
            value={priceMin}
            aria-label="Minimum price"
            className="price-range"
            onChange={(e) => {
              const next = Math.min(Number(e.target.value), priceMax - 5);
              setPriceMin(next);
              setPage(1);
            }}
          />
          <input
            type="range"
            min={PRICE_MIN}
            max={PRICE_MAX}
            step={5}
            value={priceMax}
            aria-label="Maximum price"
            className="price-range"
            onChange={(e) => {
              const next = Math.max(Number(e.target.value), priceMin + 5);
              setPriceMax(next);
              setPage(1);
            }}
          />
        </div>
        <div className="flex justify-between text-[11px] text-muted">
          <span>${PRICE_MIN}</span>
          <span>${PRICE_MAX}</span>
        </div>
      </div>

      <div>
        <p className="mb-2.5 text-sm font-semibold text-brand-deep">Ranking</p>
        <div className="space-y-2">
          <button
            type="button"
            onClick={() => {
              setMinRating(0);
              setPage(1);
            }}
            className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 text-sm transition ${
              minRating === 0
                ? "border-accent bg-accent/10 text-brand-deep"
                : "border-[var(--line)] text-brand-deep hover:bg-[#f3fafc]"
            }`}
          >
            Any ranking
          </button>
          {cruiseFilterMeta.rankings.map((stars) => (
            <button
              key={stars}
              type="button"
              onClick={() => {
                setMinRating(stars);
                setPage(1);
              }}
              className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 text-sm transition ${
                minRating === stars
                  ? "border-accent bg-accent/10 text-brand-deep"
                  : "border-[var(--line)] text-brand-deep hover:bg-[#f3fafc]"
              }`}
            >
              <span className="inline-flex items-center gap-0.5 text-amber-400">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`h-3.5 w-3.5 ${i < stars ? "text-amber-400" : "text-[#d7e2e7]"}`}
                    fill="currentColor"
                    strokeWidth={0}
                  />
                ))}
              </span>
              <span className="text-xs font-semibold text-muted">
                {stars === 5 ? "5 stars" : `${stars}+ stars`}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="mb-2.5 text-sm font-semibold text-brand-deep">Cruise type</p>
        <div className="space-y-2">
          {cruiseFilterMeta.cruiseTypes.map((type) => (
            <label
              key={type}
              className="flex cursor-pointer items-center gap-2 text-sm text-brand-deep"
            >
              <input
                type="checkbox"
                checked={types.includes(type)}
                onChange={() => toggle(type, types, setTypes, true)}
                className="accent-[var(--accent)]"
              />
              {type}
            </label>
          ))}
        </div>
      </div>

      <div>
        <p className="mb-2.5 text-sm font-semibold text-brand-deep">Activities</p>
        <div className="flex flex-wrap gap-2">
          {cruiseFilterMeta.activities.map((item) => (
            <Pill
              key={item}
              active={activities.includes(item)}
              onClick={() => toggle(item, activities, setActivities)}
            >
              {item}
            </Pill>
          ))}
        </div>
      </div>

      <div>
        <p className="mb-2.5 text-sm font-semibold text-brand-deep">Facilities</p>
        <div className="flex flex-wrap gap-2">
          {cruiseFilterMeta.facilities.map((item) => (
            <Pill
              key={item}
              active={facilities.includes(item)}
              onClick={() => toggle(item, facilities, setFacilities)}
            >
              {item}
            </Pill>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <section className="bg-white py-10 sm:py-12">
      <div className="mx-auto grid w-[min(1180px,calc(100%-2rem))] gap-6 lg:grid-cols-[280px_1fr] lg:gap-8">
        <aside className="hidden h-fit rounded-2xl border border-[var(--line)] bg-white p-5 shadow-[0_8px_24px_rgba(13,58,77,0.04)] lg:sticky lg:top-28 lg:block">
          {filters}
        </aside>

        <div>
          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-[family-name:var(--font-display)] text-xl font-semibold text-brand-deep sm:text-2xl">
                {filtered.length} suitable cruise tours in {destinationName}
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setMobileFilters(true)}
                className="inline-flex items-center gap-2 rounded-full border border-[var(--line)] px-3 py-2 text-sm font-semibold text-brand-deep lg:hidden"
              >
                <SlidersHorizontal className="h-4 w-4" />
                Filters
              </button>
              <label className="relative inline-flex items-center gap-2 text-sm text-muted">
                Sort by:
                <select
                  value={sort}
                  onChange={(e) => {
                    setSort(e.target.value as SortKey);
                    setPage(1);
                  }}
                  className="appearance-none rounded-full border border-[var(--line)] bg-white py-2 pr-8 pl-3 text-sm font-semibold text-brand-deep outline-none"
                >
                  <option value="latest">Latest</option>
                  <option value="price-asc">Pricing ascending</option>
                  <option value="price-desc">Pricing descending</option>
                  <option value="rating-desc">Highest ranking</option>
                </select>
                <ChevronDown className="pointer-events-none absolute top-1/2 right-2.5 h-4 w-4 -translate-y-1/2 text-muted" />
              </label>
            </div>
          </div>

          <div className="space-y-4">
            {pageItems.map((cruise) => (
              <CruiseListCard key={cruise.id} cruise={cruise} />
            ))}
            {pageItems.length === 0 && (
              <div className="rounded-2xl border border-dashed border-[var(--line)] px-6 py-16 text-center text-muted">
                No cruises match your filters.{" "}
                <button
                  type="button"
                  onClick={clearAll}
                  className="font-semibold text-accent"
                >
                  Clear filters
                </button>{" "}
                or{" "}
                <a href="/cruise-tours" className="font-semibold text-accent">
                  browse all cruises
                </a>
                .
              </div>
            )}
          </div>

          {totalPages > 1 && (
            <nav
              className="mt-8 flex flex-wrap items-center justify-center gap-2"
              aria-label="Pagination"
            >
              <button
                type="button"
                disabled={currentPage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="rounded-full border border-[var(--line)] px-3 py-1.5 text-sm font-semibold text-brand-deep disabled:opacity-40"
              >
                Prev
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setPage(n)}
                  className={`grid h-9 w-9 place-items-center rounded-full text-sm font-semibold ${
                    n === currentPage
                      ? "bg-accent text-white"
                      : "border border-[var(--line)] text-brand-deep hover:bg-[#f3fafc]"
                  }`}
                >
                  {n}
                </button>
              ))}
              <button
                type="button"
                disabled={currentPage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="rounded-full border border-[var(--line)] px-3 py-1.5 text-sm font-semibold text-brand-deep disabled:opacity-40"
              >
                Next
              </button>
            </nav>
          )}
        </div>
      </div>

      {mobileFilters && (
        <div className="fixed inset-0 z-[70] lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-black/40"
            aria-label="Close filters"
            onClick={() => setMobileFilters(false)}
          />
          <div className="absolute inset-y-0 left-0 w-[min(340px,88vw)] overflow-y-auto bg-white p-5 shadow-xl">
            {filters}
            <button
              type="button"
              onClick={() => setMobileFilters(false)}
              className="btn-accent mt-6 w-full py-3 text-sm"
            >
              Show {filtered.length} cruises
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
