import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import Reveal from "../../components/common/Reveal";
import Collapse from "../../components/common/Collapse";
import FilterSidebar from "../../components/user/shop/FilterSidebar";
import ShopToolbar from "../../components/user/shop/ShopToolbar";
import ShopProductCard from "../../components/user/shop/ShopProductCard";
import { products } from "../../../src/data/products";

const emptyFilters = { city: null, categories: [], price: null };

const inPriceRange = (price, range) => {
  if (range === "under-1000") return price < 1000;
  if (range === "1000-2000") return price >= 1000 && price <= 2000;
  if (range === "above-2000") return price > 2000;
  return true;
};


export default function Products() {
  const [params] = useSearchParams();
  const categoryFromUrl = params.get("category"); 

  const [filters, setFilters] = useState({
    ...emptyFilters,
    categories: categoryFromUrl ? [categoryFromUrl] : [],
  });
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("popular");
  const [filtersOpen, setFiltersOpen] = useState(false);

  useEffect(() => {
    setFilters((f) => ({ ...f, categories: categoryFromUrl ? [categoryFromUrl] : [] }));
  }, [categoryFromUrl]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = products.filter(
      (p) =>
        (!filters.city || p.city === filters.city) &&
        (filters.categories.length === 0 || filters.categories.includes(p.category)) &&
        (!filters.price || inPriceRange(p.price, filters.price)) &&
        (!q || p.name.toLowerCase().includes(q))
    );
    if (sort === "price-asc") list.sort((a, b) => a.price - b.price);
    else if (sort === "price-desc") list.sort((a, b) => b.price - a.price);
    else list.sort((a, b) => a.rank - b.rank);
    return list;
  }, [filters, query, sort]);

  const activeFilters = (filters.city ? 1 : 0) + filters.categories.length + (filters.price ? 1 : 0);
  const reset = () => {
    setFilters(emptyFilters);
    setQuery("");
  };

  return (
    <div className="flex flex-col gap-4 lg:grid lg:grid-cols-12 lg:items-start lg:gap-8">
      <Reveal className="hidden lg:col-span-3 lg:block">
        <FilterSidebar filters={filters} setFilters={setFilters} onReset={reset} className="flex" />
      </Reveal>

      <div className="flex flex-col gap-4 lg:col-span-9 lg:gap-6">
        <ShopToolbar
          city={filters.city}
          count={results.length}
          query={query}
          setQuery={setQuery}
          sort={sort}
          setSort={setSort}
          activeFilters={activeFilters}
          filtersOpen={filtersOpen}
          onToggleFilters={() => setFiltersOpen((v) => !v)}
          mobilePanel={
            <Collapse open={filtersOpen}>
              <FilterSidebar filters={filters} setFilters={setFilters} onReset={reset} className="flex" />
            </Collapse>
          }
        />

        {results.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2 lg:gap-6 xl:grid-cols-3">
            {results.map((p, i) => (
              <Reveal key={p.id} delay={(i % 3) * 100} className="h-full">
                <ShopProductCard product={p} />
              </Reveal>
            ))}
          </div>
        ) : (
          <Reveal className="rounded-xl border border-line bg-white p-8 text-center">
            <h2 className="font-display text-2xl font-semibold text-ink">Nothing matches these filters</h2>
            <p className="mt-1 text-sm text-muted">Try removing a filter or searching for something else.</p>
            <button
              type="button"
              onClick={reset}
              className="mt-4 rounded-lg bg-primary px-6 py-3 text-sm font-medium text-white transition hover:-translate-y-0.5 hover:shadow-md"
            >
              Reset filters
            </button>
          </Reveal>
        )}
      </div>
    </div>
  );
}
