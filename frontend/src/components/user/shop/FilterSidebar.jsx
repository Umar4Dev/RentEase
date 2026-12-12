import { Check } from "lucide-react";
import { filterOptions } from "../../../../src/data/products";

function Option({ type, name, label, checked, onChange }) {
  const isRadio = type === "radio";
  return (
    <label className="group flex cursor-pointer items-center gap-2 text-sm leading-[22px] text-ink">
      <span className="relative flex size-4 shrink-0 items-center justify-center">
        <input
          type={type}
          name={name}
          checked={checked}
          onChange={onChange}
          className={`peer size-4 cursor-pointer appearance-none border border-[#6b7280] bg-white transition checked:border-primary checked:bg-primary focus-visible:ring-2 focus-visible:ring-primary/30 group-hover:border-primary ${
            isRadio ? "rounded-full" : "rounded-[4px]"
          }`}
        />
        {isRadio ? (
          <span className="pointer-events-none absolute size-1.5 rounded-full bg-white opacity-0 transition-opacity peer-checked:opacity-100" />
        ) : (
          <Check
            strokeWidth={3}
            className="pointer-events-none absolute size-3 text-white opacity-0 transition-opacity peer-checked:opacity-100"
          />
        )}
      </span>
      {label}
    </label>
  );
}

function Group({ title, first = false, children }) {
  return (
    <div className={`flex flex-col gap-[7.5px] ${first ? "" : "border-t border-line pt-4"}`}>
      <h3 className="text-sm font-medium leading-5 text-ink">{title}</h3>
      {children}
    </div>
  );
}

export default function FilterSidebar({ filters, setFilters, onReset, className = "" }) {
  const toggleCategory = (slug) =>
    setFilters((f) => ({
      ...f,
      categories: f.categories.includes(slug)
        ? f.categories.filter((c) => c !== slug)
        : [...f.categories, slug],
    }));

  return (
    <aside className={`flex-col gap-6 rounded-xl border border-line bg-white p-6 ${className}`}>
      <div className="flex items-center justify-between border-b border-line pb-2">
        <h2 className="text-lg font-semibold leading-[26px] text-ink">Filters</h2>
        <button
          type="button"
          onClick={onReset}
          className="text-[13px] font-medium text-primary transition-opacity hover:opacity-70"
        >
          Reset
        </button>
      </div>

      <Group title="City" first>
        {filterOptions.cities.map((c) => (
          <Option
            key={c}
            type="radio"
            name="city"
            label={c}
            checked={filters.city === c}
            onChange={() => setFilters((f) => ({ ...f, city: c }))}
          />
        ))}
      </Group>

      <Group title="Furniture">
        {filterOptions.furniture.map((o) => (
          <Option
            key={o.slug}
            type="checkbox"
            label={o.label}
            checked={filters.categories.includes(o.slug)}
            onChange={() => toggleCategory(o.slug)}
          />
        ))}
      </Group>

      <Group title="Appliances">
        {filterOptions.appliances.map((o) => (
          <Option
            key={o.slug}
            type="checkbox"
            label={o.label}
            checked={filters.categories.includes(o.slug)}
            onChange={() => toggleCategory(o.slug)}
          />
        ))}
      </Group>

      <Group title="Monthly rent">
        {filterOptions.prices.map((p) => (
          <Option
            key={p.id}
            type="radio"
            name="price"
            label={p.label}
            checked={filters.price === p.id}
            onChange={() => setFilters((f) => ({ ...f, price: p.id }))}
          />
        ))}
      </Group>
    </aside>
  );
}
