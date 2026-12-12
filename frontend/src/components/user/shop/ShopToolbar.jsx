import { Search, ChevronDown, SlidersHorizontal } from "lucide-react";
import Reveal from "../../common/Reveal";
import { sortOptions } from "../../../data/products";

function SearchField({ value, onChange, placeholder, className = "", height = "h-10" }) {
  return (
    <div className={`relative ${className}`}>
      <Search size={18} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`${height} w-full rounded-lg border border-line bg-white pl-9 pr-3 text-sm text-ink placeholder:text-[#6b7280] focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15`}
      />
    </div>
  );
}

function SortSelect({ value, onChange, prefix = "", className = "", textCls = "text-sm py-[9px]" }) {
  return (
    <div className={`relative ${className}`}>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label="Sort products"
        className={`w-full cursor-pointer appearance-none rounded-lg border border-line bg-white pl-[13px] pr-9 text-ink focus:border-primary focus:outline-none ${textCls}`}
      >
        {sortOptions.map((o) => (
          <option key={o.value} value={o.value}>
            {prefix}
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown size={18} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted" />
    </div>
  );
}

export default function ShopToolbar({
  city, count, query, setQuery, sort, setSort, activeFilters, filtersOpen, onToggleFilters, mobilePanel,
}) {
  return (
    <Reveal className="flex flex-col gap-4">
      {/* Title + (desktop) search & sort */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="font-display text-[28px] font-semibold leading-9 tracking-[-0.25px] text-ink lg:text-4xl lg:leading-[44px]">
            <span className="lg:hidden">Shop rentals</span>
            <span className="hidden lg:inline">All rentals{city ? ` in ${city}` : ""}</span>
          </h1>
          <p className="text-xs leading-[18px] text-muted lg:text-sm lg:leading-[22px]">
            <span className="lg:hidden">
              {count} {count === 1 ? "item" : "items"} available{city ? ` in ${city}` : ""}
            </span>
            <span className="hidden lg:inline">
              Showing {count} curated furniture and appliance {count === 1 ? "piece" : "pieces"}
            </span>
          </p>
        </div>

        <div className="hidden items-center gap-4 lg:flex">
          <SearchField value={query} onChange={setQuery} placeholder="Search within results..." className="w-56" />
          <label className="flex items-center gap-2">
            <span className="text-[13px] font-medium text-muted">Sort</span>
            <SortSelect value={sort} onChange={setSort} className="w-44" />
          </label>
        </div>
      </div>

      {/* Mobile: search + filters + sort */}
      <div className="flex flex-col gap-2 lg:hidden">
        <SearchField value={query} onChange={setQuery} placeholder="Search beds, sofas, fridges..." height="h-11" />
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onToggleFilters}
            aria-expanded={filtersOpen}
            className={`flex flex-1 items-center justify-center gap-1 rounded-lg border bg-white px-4 py-[11px] text-[13px] font-medium transition active:scale-[0.98] ${
              activeFilters > 0 || filtersOpen ? "border-primary text-primary" : "border-line text-ink"
            }`}
          >
            <SlidersHorizontal size={18} strokeWidth={1.5} />
            Filters{activeFilters > 0 ? ` (${activeFilters})` : ""}
          </button>
          <SortSelect
            value={sort}
            onChange={setSort}
            prefix="Sort: "
            className="flex-1"
            textCls="text-[13px] font-medium py-[11px]"
          />
        </div>
        {mobilePanel}
      </div>
    </Reveal>
  );
}
