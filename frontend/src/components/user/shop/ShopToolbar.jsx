
import { useSearchParams } from "react-router-dom";
import {
  Search,
  ChevronDown,
  SlidersHorizontal,
} from "lucide-react";

import Reveal from "../../common/Reveal";
import { sortOptions } from "../../../data/products";

const titles = {
  furniture: "Furniture on rent",
  appliances: "Appliances on rent",
};

const inputStyle =
  "h-10 border border-line bg-white text-sm text-ink outline-none transition-colors hover:border-primary focus:border-primary focus:ring-2 focus:ring-primary/15";

export default function ShopToolbar({
  city,
  count,
  query,
  setQuery,
  sort,
  setSort,
  activeFilters,
  filtersOpen,
  onToggleFilters,
  mobilePanel,
}) {
  const [searchParams] = useSearchParams();

  const title =
    titles[searchParams.get("category")] ||
    "Rent furniture & appliances";

  return (
    <Reveal>
      {/* Main heading and toolbar */}
      <div className="flex flex-col gap-4 border-b border-line pb-5 lg:flex-row lg:items-center lg:justify-between">

        {/* Heading */}
        <div className="min-w-0">
          <h1 className="font-display text-xl font-semibold text-ink sm:text-2xl">
            {title}
            {city && (
              <span className="text-primary">
                {" "}in {city}
              </span>
            )}
          </h1>

          <p className="mt-1 text-xs text-muted sm:text-sm">
            Monthly rental plans
            <span className="mx-2 text-line">·</span>
            {count} {count === 1 ? "product" : "products"}
          </p>
        </div>

        {/* Search and Sort */}
        <div className="flex w-full items-center gap-2.5 lg:w-auto lg:shrink-0">

          {/* Search */}
          <div className="relative min-w-0 flex-1 lg:w-56 lg:flex-none">
            <Search
              size={16}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
            />

            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search products..."
              aria-label="Search products"
              className={`${inputStyle} w-full rounded-lg pl-10 pr-3 placeholder:text-muted`}
            />
          </div>

          {/* Sort */}
          <div className="relative w-[145px] shrink-0 sm:w-40">
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              aria-label="Sort products"
              className={`${inputStyle} w-full cursor-pointer appearance-none rounded-lg pl-3 pr-9`}
            >
              {sortOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>

            <ChevronDown
              size={15}
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted"
            />
          </div>

          {/* Mobile Filters */}
          <button
            type="button"
            onClick={onToggleFilters}
            aria-expanded={filtersOpen}
            className={`flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-lg border px-3 text-sm font-medium transition-colors lg:hidden ${filtersOpen || activeFilters > 0
                ? "border-primary bg-primary/10 text-primary"
                : "border-line bg-white text-ink hover:border-primary"
              }`}
          >
            <SlidersHorizontal size={15} />
            <span className="hidden xs:inline">Filters</span>

            {activeFilters > 0 && (
              <span className="text-xs">
                ({activeFilters})
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Mobile filter panel */}
      <div className="mt-3 lg:hidden">
        {mobilePanel}
      </div>
    </Reveal>
  );
}
