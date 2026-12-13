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
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 9;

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
    setCurrentPage(1);
  };

  // Pagination
  const totalPages = Math.ceil(results.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedResults = results.slice(startIndex, startIndex + itemsPerPage);

  useEffect(() => {
    setCurrentPage(1);
  }, [filters, query, sort]);

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-8 md:px-6">
      <div className="flex gap-6">
        {/* Sidebar */}
        <div className="hidden lg:block lg:w-64">
          <FilterSidebar filters={filters} setFilters={setFilters} onReset={reset} />
        </div>

        {/* Main */}
        <div className="flex-1 space-y-6">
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
                <div className="mt-4">
                  <FilterSidebar filters={filters} setFilters={setFilters} onReset={reset} />
                </div>
              </Collapse>
            }
          />

          {results.length > 0 ? (
            <>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {paginatedResults.map((p, i) => (
                  <Reveal key={p.id} delay={i * 50}>
                    <ShopProductCard product={p} />
                  </Reveal>
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 pt-4">
                  <button
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="rounded-lg border border-line px-4 py-2 text-sm text-ink transition-all hover:border-primary hover:text-primary disabled:opacity-40"
                  >
                    Previous
                  </button>

                  <div className="flex gap-1">
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                      <button
                        key={page}
                        onClick={() => setCurrentPage(page)}
                        className={`size-9 rounded-lg text-sm transition-all ${
                          currentPage === page
                            ? "bg-primary text-white"
                            : "border border-line text-ink hover:border-primary"
                        }`}
                      >
                        {page}
                      </button>
                    ))}
                  </div>

                  <button
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="rounded-lg border border-line px-4 py-2 text-sm text-ink transition-all hover:border-primary hover:text-primary disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="rounded-xl border border-line bg-white p-12 text-center">
              <h2 className="text-xl font-medium text-ink">No products found</h2>
              <p className="mt-2 text-sm text-muted">Try adjusting your filters</p>
              <button
                onClick={reset}
                className="mt-4 rounded-lg bg-primary px-6 py-2 text-sm text-white hover:bg-primary-hover"
              >
                Clear Filters
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
