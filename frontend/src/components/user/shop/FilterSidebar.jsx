
import { useState } from "react";
import {
  X,
  MapPin,
  Package,
  IndianRupee,
  ChevronDown,
} from "lucide-react";

import { filterOptions } from "../../../../src/data/products";

const MIN_PRICE = 0;
const MAX_PRICE = 5000;

function FilterSection({ title, icon: Icon, children }) {
  const [isOpen, setIsOpen] = useState(true);

  return (
    <section className="border-b border-line last:border-0">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        className="flex w-full items-center justify-between py-4 text-left"
      >
        <span className="flex items-center gap-2.5">
          <Icon size={16} strokeWidth={1.8} className="text-primary" />
          <span className="text-[13px] font-semibold text-ink">
            {title}
          </span>
        </span>

        <ChevronDown
          size={16}
          className={`text-muted transition-transform duration-200 ${isOpen ? "rotate-180" : ""
            }`}
        />
      </button>

      {isOpen && <div className="pb-4">{children}</div>}
    </section>
  );
}

function PriceRange({ minPrice, maxPrice, onChange }) {
  const minPercent = (minPrice / MAX_PRICE) * 100;
  const maxPercent = (maxPrice / MAX_PRICE) * 100;

  return (
    <div className="space-y-4">
      {/* Selected values */}
      <div className="grid grid-cols-2 gap-2">
        <div className="rounded-lg border border-line bg-surface px-3 py-2">
          <p className="text-[10px] text-muted">Minimum</p>
          <p className="mt-0.5 text-sm font-semibold text-ink">
            ₹{minPrice.toLocaleString("en-IN")}
          </p>
        </div>

        <div className="rounded-lg border border-line bg-surface px-3 py-2">
          <p className="text-[10px] text-muted">Maximum</p>
          <p className="mt-0.5 text-sm font-semibold text-ink">
            ₹{maxPrice.toLocaleString("en-IN")}
          </p>
        </div>
      </div>

      {/* Range slider */}
      <div className="relative flex h-6 items-center">
        <div className="absolute h-1.5 w-full rounded-full bg-line" />

        <div
          className="absolute h-1.5 rounded-full bg-primary"
          style={{
            left: `${minPercent}%`,
            right: `${100 - maxPercent}%`,
          }}
        />

        <input
          type="range"
          min={MIN_PRICE}
          max={MAX_PRICE}
          step="100"
          value={minPrice}
          onChange={(e) =>
            onChange({
              minPrice: Math.min(Number(e.target.value), maxPrice - 100),
              maxPrice,
            })
          }
          aria-label="Minimum monthly rent"
          className="range-thumb absolute z-20 h-6 w-full cursor-pointer appearance-none bg-transparent"
        />

        <input
          type="range"
          min={MIN_PRICE}
          max={MAX_PRICE}
          step="100"
          value={maxPrice}
          onChange={(e) =>
            onChange({
              minPrice,
              maxPrice: Math.max(Number(e.target.value), minPrice + 100),
            })
          }
          aria-label="Maximum monthly rent"
          className="range-thumb pointer-events-none absolute z-10 h-6 w-full appearance-none bg-transparent"
        />
      </div>

      <div className="flex justify-between text-[11px] text-muted">
        <span>₹0</span>
        <span>₹5,000+</span>
      </div>
    </div>
  );
}

export default function FilterSidebar({
  filters,
  setFilters,
  onReset,
  categories = [],
  cities = filterOptions.cities,
  hasUrlCategory = false,
  className = "",
}) {
  const minPrice = filters.minPrice ?? MIN_PRICE;
  const maxPrice = filters.maxPrice ?? MAX_PRICE;

  const hasActiveFilters =
    filters.city ||
    filters.categories.length > 0 ||
    filters.minPrice > MIN_PRICE ||
    filters.maxPrice < MAX_PRICE ||
    filters.price ||
    hasUrlCategory;

  const toggleCategory = (category) => {
    setFilters((f) => ({
      ...f,
      categories: f.categories.includes(category._id)
        ? f.categories.filter((id) => id !== category._id)
        : [...f.categories, category._id],
    }));
  };

  const updatePrice = ({ minPrice, maxPrice }) => {
    setFilters((f) => ({
      ...f,
      minPrice,
      maxPrice,
      price: "",
    }));
  };

  return (
    <aside
      className={`sticky top-20 rounded-xl border border-line bg-white px-4 ${className}`}
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-line py-4">
        <div>
          <h3 className="text-sm font-semibold text-ink">
            Refine your search
          </h3>
          <p className="mt-1 text-[11px] text-muted">
            Find the right rental for you
          </p>
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onReset}
            className="flex items-center gap-1 text-xs font-medium text-primary hover:text-primary-hover"
          >
            <X size={13} />
            Reset
          </button>
        )}
      </div>

      {/* Location */}
      <FilterSection title="Location" icon={MapPin}>
        <div className="grid grid-cols-2 gap-2">
          {cities.map((city) => {
            const selected = filters.city === city;

            return (
              <button
                key={city}
                type="button"
                onClick={() =>
                  setFilters((f) => ({ ...f, city }))
                }
                className={`rounded-lg border px-2 py-2 text-xs transition-colors ${selected
                  ? "border-primary bg-primary/10 font-semibold text-primary"
                  : "border-line text-muted hover:border-primary hover:text-ink"
                  }`}
              >
                {city}
              </button>
            );
          })}
        </div>
      </FilterSection>

      {/* Category */}

      {/* Category */}
      <FilterSection title="Category" icon={Package}>
        <div className="flex flex-wrap gap-2">
          {categories.map((category) => {
            const selected = filters.categories.includes(category._id);

            return (
              <button
                key={category._id}
                type="button"
                aria-pressed={selected}
                onClick={() => toggleCategory(category)}
                className={`max-w-full rounded-md border px-3 py-2 text-left text-xs leading-4 transition-colors ${selected
                    ? "border-primary bg-primary/10 font-semibold text-primary"
                    : "border-line bg-white text-muted hover:border-primary hover:text-ink"
                  }`}
              >
                {category.name}
              </button>
            );
          })}
        </div>
      </FilterSection>


      {/* Monthly Rent */}
      <FilterSection title="Monthly Rent" icon={IndianRupee}>
        <PriceRange
          minPrice={minPrice}
          maxPrice={maxPrice}
          onChange={updatePrice}
        />
      </FilterSection>
    </aside>
  );
}
