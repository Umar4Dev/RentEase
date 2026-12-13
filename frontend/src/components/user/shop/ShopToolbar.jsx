import { Search, ChevronDown, SlidersHorizontal, Grid3x3, LayoutGrid } from "lucide-react";
import Reveal from "../../common/Reveal";
import { sortOptions } from "../../../data/products";

function SearchField({ value, onChange, placeholder }) {
  return (
    <div className="relative flex-1">
      <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" strokeWidth={2} />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="h-11 w-full rounded-xl border border-line bg-white pl-11 pr-4 text-sm text-ink placeholder:text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/10"
      />
    </div>
  );
}

function SortSelect({ value, onChange }) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label="Sort products"
        className="h-11 cursor-pointer appearance-none rounded-xl border border-line bg-white pl-4 pr-10 text-sm font-medium text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/10"
      >
        {sortOptions.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown size={18} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted" strokeWidth={2} />
    </div>
  );
}

export default function ShopToolbar({
  city, count, query, setQuery, sort, setSort, activeFilters, filtersOpen, onToggleFilters, mobilePanel,
}) {
  return (
    <Reveal className="space-y-4">
      {/* Header */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-ink lg:text-4xl">
            {city ? `Rentals in ${city}` : "All Rentals"}
          </h1>
          <p className="mt-1 text-sm text-muted">
            {count} {count === 1 ? "product" : "products"} available
          </p>
        </div>

        {/* Desktop Controls */}
        <div className="hidden items-center gap-3 lg:flex">
          <SearchField value={query} onChange={setQuery} placeholder="Search products..." />
          <SortSelect value={sort} onChange={setSort} />
        </div>
      </div>

     
      <div className="flex flex-col gap-3 lg:hidden">
        <SearchField value={query} onChange={setQuery} placeholder="Search products..." />
        <div className="flex gap-3">
          <button
            type="button"
            onClick={onToggleFilters}
            aria-expanded={filtersOpen}
            className={`flex flex-1 items-center justify-center gap-2 rounded-xl border-2 px-4 py-2.5 text-sm font-semibold transition-all ${
              activeFilters > 0 || filtersOpen 
                ? "border-primary bg-primary text-white" 
                : "border-line bg-white text-ink hover:border-primary/40"
            }`}
          >
            <SlidersHorizontal size={18} strokeWidth={2} />
            Filters{activeFilters > 0 ? ` (${activeFilters})` : ""}
          </button>
          <SortSelect value={sort} onChange={setSort} />
        </div>
        {mobilePanel}
      </div>
    </Reveal>
  );
}
