import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import Reveal from "../../common/Reveal";
import { categoriesApi } from "../../../api/modules/categories";
import { getCategorySlug } from "./categoryIcons";

// 12 fills complete rows at 3, 4 and 6 columns
const VISIBLE_LIMIT = 12;

const GRID = "grid grid-cols-3 gap-2.5 sm:grid-cols-4 sm:gap-3 lg:grid-cols-6";
const TILE = "aspect-[6/5] w-full rounded-xl";

// categoryId / category may arrive as an id string or a populated object
function getProductCategoryId(product) {
  const value = product.categoryId || product.category;
  const id = value?._id || value?.id || value;
  return id ? String(id) : "";
}

function CategorySkeleton() {
  return (
    <div
      aria-hidden="true"
      className={`${TILE} bg-[#edf2f0] motion-safe:animate-pulse`}
    />
  );
}

function CategoryItem({ category, count }) {
  const image = category.image || category.imageUrl || "";
  const [failedImage, setFailedImage] = useState("");
  const hasImage = Boolean(image) && image !== failedImage;

  return (
    <Link
      to={`/shop?category=${encodeURIComponent(getCategorySlug(category))}`}
      className={`${TILE} group relative flex min-w-0 flex-col overflow-hidden bg-primary p-2 text-center text-white shadow-sm ring-1 ring-inset ring-white/15 hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary motion-safe:transition motion-safe:hover:-translate-y-0.5 sm:p-3 ${hasImage ? "justify-end" : "items-center justify-center"
        }`}
    >
      {hasImage && (
        <>
          <img
            src={image}
            alt=""
            loading="lazy"
            onError={() => setFailedImage(image)}
            className="absolute inset-0 h-full w-full object-cover"
          />
          <span className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
        </>
      )}

      <h3 className="relative line-clamp-3 max-w-full break-words text-xs font-semibold leading-snug sm:text-sm">
        {category.name}
      </h3>
      {count > 0 && (
        <p className="relative mt-1 text-[11px] text-white/85 sm:text-xs">
          {count} {count === 1 ? "item" : "items"}
        </p>
      )}
    </Link>
  );
}

export default function CategorySection({
  products = [],
  productsLoading = false,
  productsError = "",
}) {
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    let active = true;

    categoriesApi
      .list()
      .then((data) => {
        if (active) setCategories(data.categories);
      })
      .catch((requestError) => {
        if (active) {
          setError(
            requestError.response?.data?.message ||
            "Unable to load product categories.",
          );
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const activeCategories = categories.filter(
    (category) => category.isActive !== false,
  );

  const productCounts = useMemo(() => {
    const counts = new Map();

    products.forEach((product) => {
      const id = getProductCategoryId(product);
      if (product.isActive === false || !id) return;

      counts.set(id, (counts.get(id) || 0) + 1);
    });

    return counts;
  }, [products]);

  const loading = isLoading || productsLoading;
  const getCount = (category) =>
    productsError ? 0 : productCounts.get(String(category._id)) || 0;

  // Only categories with stock, biggest first. If no count matches at all
  // (products failed or not linked), list every name instead of a blank section.
  const availableCategories = activeCategories
    .filter((category) => getCount(category) > 0)
    .sort((a, b) => getCount(b) - getCount(a));
  const shownCategories = availableCategories.length
    ? availableCategories
    : activeCategories;

  const canExpand = shownCategories.length > VISIBLE_LIMIT;
  const visibleCategories = expanded
    ? shownCategories
    : shownCategories.slice(0, VISIBLE_LIMIT);

  return (
    <section id="categories" aria-labelledby="category-section-title">
      <Reveal>
        <div className="mb-6 flex items-end justify-between gap-4">
          <div className="min-w-0">
            <h2
              id="category-section-title"
              className="font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl"
            >
              Explore our categories
            </h2>
            <p className="mt-1 text-sm text-muted">
              Everything you need to make a place feel like home.
            </p>
          </div>

          <Link
            to="/shop"
            className="inline-flex shrink-0 items-center gap-1 py-1 text-sm font-semibold text-primary hover:underline"
          >
            Shop all
            <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </Reveal>

      {error ? (
        <p role="alert" className="py-6 text-sm text-red-700">
          {error}
        </p>
      ) : loading ? (
        <div className={GRID} role="status" aria-label="Loading categories">
          {Array.from({ length: VISIBLE_LIMIT }, (_, index) => (
            <CategorySkeleton key={index} />
          ))}
        </div>
      ) : activeCategories.length === 0 ? (
        <p className="rounded-xl bg-sage/20 px-4 py-8 text-center text-sm text-muted">
          No categories available right now.
        </p>
      ) : (
        <>
          <ul id="category-list" className={GRID}>
            {visibleCategories.map((category) => (
              <li key={category._id} className="min-w-0">
                <CategoryItem category={category} count={getCount(category)} />
              </li>
            ))}
          </ul>

          {canExpand && (
            <button
              type="button"
              onClick={() => setExpanded((value) => !value)}
              aria-expanded={expanded}
              aria-controls="category-list"
              className="mx-auto mt-6 flex items-center gap-1.5 rounded-full border border-primary/25 px-5 py-2.5 text-sm font-semibold text-primary hover:bg-primary/5"
            >
              {expanded
                ? "Show fewer"
                : `Show all ${shownCategories.length} categories`}
              <ChevronDown
                size={16}
                aria-hidden="true"
                className={expanded ? "rotate-180" : ""}
              />
            </button>
          )}
        </>
      )}
    </section>
  );
}