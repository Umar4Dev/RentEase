import { X, MapPin, Package, DollarSign } from "lucide-react";
import { filterOptions } from "../../../../src/data/products";

function RadioOption({ name, label, checked, onChange }) {
  return (
    <label className="flex cursor-pointer items-center gap-2.5 py-1.5 transition-colors hover:text-primary">
      <div className="relative flex size-4 shrink-0 items-center justify-center">
        <input
          type="radio"
          name={name}
          checked={checked}
          onChange={onChange}
          className="peer size-4 cursor-pointer appearance-none rounded-full border-2 border-muted/50 transition checked:border-primary checked:bg-primary"
        />
        <div className="pointer-events-none absolute size-1.5 rounded-full bg-white opacity-0 peer-checked:opacity-100" />
      </div>
      <span className={`text-sm transition-colors ${checked ? "font-medium text-ink" : "text-muted"}`}>
        {label}
      </span>
    </label>
  );
}

function CheckboxOption({ label, checked, onChange }) {
  return (
    <label className="flex cursor-pointer items-center gap-2.5 py-1.5 transition-colors hover:text-primary">
      <div className="relative flex size-4 shrink-0 items-center justify-center">
        <input
          type="checkbox"
          checked={checked}
          onChange={onChange}
          className="peer size-4 cursor-pointer appearance-none rounded border-2 border-muted/50 transition checked:border-primary checked:bg-primary"
        />
        <svg
          className="pointer-events-none absolute size-3 text-white opacity-0 peer-checked:opacity-100"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
        </svg>
      </div>
      <span className={`text-sm transition-colors ${checked ? "font-medium text-ink" : "text-muted"}`}>
        {label}
      </span>
    </label>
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
  const toggleCategory = (category) =>
    setFilters((f) => ({
      ...f,
      categories: f.categories.includes(category._id)
        ? f.categories.filter((id) => id !== category._id)
        : [...f.categories, category._id],
    }));

  const hasActiveFilters =
    filters.city ||
    filters.categories.length > 0 ||
    filters.price ||
    hasUrlCategory;

  return (
    <aside className={`sticky top-20 rounded-xl border border-line bg-white p-4 ${className}`}>
      {/* Header */}
      <div className="mb-4 flex items-center justify-between border-b border-line pb-3">
        <h3 className="text-sm font-semibold text-ink">Filters</h3>
        {hasActiveFilters && (
          <button
            onClick={onReset}
            className="flex items-center gap-1 text-xs font-medium text-primary hover:text-primary-hover"
          >
            <X size={12} />
            Clear
          </button>
        )}
      </div>

      <div className="space-y-5">
        {/* Location */}
        <div className="rounded-lg border border-line bg-sage/5 p-3">
          <div className="mb-2 flex items-center gap-2">
            <MapPin size={16} className="text-primary" />
            <span className="text-xs font-semibold uppercase tracking-wider text-ink">Location</span>
          </div>
          <div className="space-y-0.5">
            {cities.map((c) => (
              <RadioOption
                key={c}
                name="city"
                label={c}
                checked={filters.city === c}
                onChange={() => setFilters((f) => ({ ...f, city: c }))}
              />
            ))}
          </div>
        </div>

        {/* Category */}
        <div className="rounded-lg border border-line bg-sage/5 p-3">
          <div className="mb-2 flex items-center gap-2">
            <Package size={16} className="text-primary" />
            <span className="text-xs font-semibold uppercase tracking-wider text-ink">Category</span>
          </div>
          <div className="space-y-0.5">
            {categories.map((category) => (
              <CheckboxOption
                key={category._id}
                label={category.name}
                checked={filters.categories.includes(category._id)}
                onChange={() => toggleCategory(category)}
              />
            ))}
          </div>
        </div>

        {/* Price */}
        <div className="rounded-lg border border-line bg-sage/5 p-3">
          <div className="mb-2 flex items-center gap-2">
            <DollarSign size={16} className="text-primary" />
            <span className="text-xs font-semibold uppercase tracking-wider text-ink">Price Range</span>
          </div>
          <div className="space-y-0.5">
            {filterOptions.prices.map((p) => (
              <RadioOption
                key={p.id}
                name="price"
                label={p.label}
                checked={filters.price === p.id}
                onChange={() => setFilters((f) => ({ ...f, price: p.id }))}
              />
            ))}
          </div>
        </div>
      </div>
    </aside>
  );
}
