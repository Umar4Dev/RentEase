import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import Reveal from "../../components/common/Reveal";
import Collapse from "../../components/common/Collapse";
import FilterSidebar from "../../components/user/shop/FilterSidebar";
import ShopToolbar from "../../components/user/shop/ShopToolbar";
import ShopProductCard from "../../components/user/shop/ShopProductCard";
import { usePublicProducts } from "../../hooks/usePublicProducts";
import { categoriesApi } from "../../api/modules/categories";

const emptyFilters = { city: null, categories: [], price: null };
const categoryAliases = {
  bed: ["bed", "beds"],
  sofa: ["sofa", "sofas"],
  table: ["table", "tables"],
  fridge: ["fridge", "refrigerator", "refrigerators"],
  "washing-machine": ["washing-machine", "washing-machines"],
  tv: ["tv", "television", "televisions"],
};
const slugify = (value = "") =>
  value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const inPriceRange = (price, range) => {
  if (range === "under-1000") return price < 1000;
  if (range === "1000-2000") return price >= 1000 && price <= 2000;
  if (range === "2000-3000") return price > 2000 && price <= 3000;
  if (range === "above-3000") return price > 3000;
  return true;
};

export default function Products() {
  const [params, setParams] = useSearchParams();
  const categoryParam = params.get("category");
  const categoryFromUrl = categoryParam?.toLowerCase();
  const [categories, setCategories] = useState([]);
  const [categoryError, setCategoryError] = useState("");

  const [filters, setFilters] = useState({
    ...emptyFilters,
  });
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("recommended");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 9;
  const urlCategoryValues = categoryAliases[categoryFromUrl] || [
    categoryFromUrl,
  ];
  const typeFromUrl =
    categoryFromUrl === "furniture"
      ? "furniture"
      : ["appliance", "appliances"].includes(categoryFromUrl)
        ? "appliance"
        : null;
  const categoryFromUrlRecord = typeFromUrl
    ? undefined
    : categories.find((category) =>
        urlCategoryValues.includes(slugify(category.name)),
      );
  const isCategoryIdParam = /^[a-f\d]{24}$/i.test(categoryParam || "");
  const urlCategoryIds = categoryFromUrlRecord
    ? [categoryFromUrlRecord._id]
    : isCategoryIdParam
      ? [categoryParam]
      : [];
  const urlGroupCategoryIds =
    typeFromUrl && !urlCategoryIds.length
      ? categories
          .filter((category) => category.type === typeFromUrl)
          .map((category) => category._id)
      : [];
  const selectedUrlCategoryIds = urlCategoryIds.length
    ? urlCategoryIds
    : urlGroupCategoryIds;
  const categoryFilterIds =
    filters.categories.length > 0
      ? filters.categories
      : selectedUrlCategoryIds;
  const sidebarFilters = { ...filters, categories: categoryFilterIds };
  const apiCategory =
    categoryFilterIds.length === 1 ? categoryFilterIds[0] : undefined;
  const apiType =
    filters.categories.length === 0 && !urlCategoryIds.length
      ? typeFromUrl
      : undefined;
  const { products, isLoading, error } = usePublicProducts({
    category: apiCategory,
    type: apiType,
  });
  const setShopFilters = (update) => {
    const currentFilters = {
      ...filters,
      categories: categoryFilterIds,
    };
    const nextFilters =
      typeof update === "function" ? update(currentFilters) : update;
    const nextCategoryIds = nextFilters.categories || [];
    setFilters({ ...nextFilters, categories: nextCategoryIds });

    const keepsUrlSelection =
      nextCategoryIds.length === selectedUrlCategoryIds.length &&
      selectedUrlCategoryIds.every((id) => nextCategoryIds.includes(id));
    if (categoryParam && selectedUrlCategoryIds.length && !keepsUrlSelection) {
      const nextParams = new URLSearchParams(params);
      nextParams.delete("category");
      setParams(nextParams, { replace: true });
    }
  };

  useEffect(() => {
    let active = true;
    categoriesApi
      .list()
      .then((data) => {
        if (active) setCategories(data.categories);
      })
      .catch((requestError) => {
        if (active) {
          setCategoryError(
            requestError.response?.data?.message ||
              "Unable to load product categories.",
          );
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const q = query.trim().toLowerCase();
  const results = products.filter(
    (p) =>
      (!filters.city ||
        p.city?.toLowerCase() === filters.city.toLowerCase()) &&
      (categoryFilterIds.length > 0
        ? categoryFilterIds.includes(p.categoryId)
        : !categoryFromUrl ||
          (typeFromUrl
            ? p.categoryType === typeFromUrl
            : urlCategoryValues.includes(p.categorySlug) ||
              p.categoryId === categoryFromUrl)) &&
      (!filters.price || inPriceRange(p.price, filters.price)) &&
      (!q || p.name.toLowerCase().includes(q))
  );
  if (sort === "price-low") results.sort((a, b) => a.price - b.price);
  else if (sort === "price-high") results.sort((a, b) => b.price - a.price);
  else if (sort === "newest") {
    results.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  const activeFilters =
    (filters.city ? 1 : 0) +
    (categoryFilterIds.length || (categoryFromUrl ? 1 : 0)) +
    (filters.price ? 1 : 0);
  const cities = [...new Set(products.map((product) => product.city).filter(Boolean))];
  const reset = () => {
    setFilters({ ...emptyFilters });
    setQuery("");
    setCurrentPage(1);
    const nextParams = new URLSearchParams(params);
    nextParams.delete("category");
    setParams(nextParams, { replace: true });
  };

  // Pagination
  const totalPages = Math.ceil(results.length / itemsPerPage);
  const visiblePage = Math.max(1, Math.min(currentPage, totalPages || 1));
  const startIndex = (visiblePage - 1) * itemsPerPage;
  const paginatedResults = results.slice(startIndex, startIndex + itemsPerPage);

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-10 md:px-0">
      <div className="flex gap-6">
        {/* Sidebar */}
        <div className="hidden lg:block lg:w-64">
          <FilterSidebar
            filters={sidebarFilters}
            setFilters={setShopFilters}
            onReset={reset}
            categories={categories}
            cities={cities}
            hasUrlCategory={Boolean(categoryFromUrl)}
          />
        </div>

        {/* Main */}
        <div className="flex-1 space-y-4">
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
                  <FilterSidebar
                    filters={sidebarFilters}
                    setFilters={setShopFilters}
                    onReset={reset}
                    categories={categories}
                    cities={cities}
                    hasUrlCategory={Boolean(categoryFromUrl)}
                  />
                </div>
              </Collapse>
            }
          />

          {categoryError && (
            <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
              {categoryError}
            </p>
          )}
          {error ? (
            <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </p>
          ) : isLoading ? (
            <p role="status" className="py-12 text-center text-sm text-muted">
              Loading products…
            </p>
          ) : results.length > 0 ? (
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
                    disabled={visiblePage === 1}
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
                          visiblePage === page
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
                    disabled={visiblePage === totalPages}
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
