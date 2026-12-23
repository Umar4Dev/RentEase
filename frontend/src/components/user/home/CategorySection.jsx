import { createElement, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Reveal from "../../common/Reveal";
import { categoriesApi } from "../../../api/modules/categories";
import { getCategoryIcon, getCategorySlug } from "./categoryIcons";

const categoryGroups = [
  {
    type: "furniture",
    title: "Furniture",
    subtitle: "Beds, sofas, tables and more",
    panelClass: "bg-[#f1f5ed]",
    iconClass: "text-[#48643d] shadow-[0_4px_0_rgba(72,100,61,0.12)]",
  },
  {
    type: "appliance",
    title: "Appliances",
    subtitle: "Fridges, washers, TVs and more",
    panelClass: "bg-[#eef4f7]",
    iconClass: "text-[#426579] shadow-[0_4px_0_rgba(66,101,121,0.12)]",
  },
];

function CategorySkeleton() {
  return (
    <div
      aria-hidden="true"
      className="min-h-32 animate-pulse rounded-2xl bg-white/70 p-4"
    >
      <div className="mx-auto size-11 rounded-xl bg-slate-200" />
      <div className="mx-auto mt-3 h-3 w-3/4 rounded bg-slate-200" />
      <div className="mx-auto mt-2 h-2.5 w-1/2 rounded bg-slate-200" />
    </div>
  );
}

function CategoryCard({ category, count, group }) {
  const hasItems = count > 0;

  return (
    <Link
      to={`/shop?category=${encodeURIComponent(getCategorySlug(category))}`}
      className={`group flex h-full flex-col rounded-2xl bg-white/85 p-3 text-center shadow-sm transition duration-150 hover:-translate-y-0.5 hover:bg-white hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:p-4 ${
        hasItems ? "" : "opacity-65 hover:opacity-100"
      }`}
      aria-label={`${category.name}, ${
        hasItems ? `${count} ${count === 1 ? "item" : "items"}` : "No items yet"
      }`}
    >
      <span
        className={`mx-auto flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br from-white to-slate-100 transition duration-150 group-hover:scale-105 ${group.iconClass}`}
        aria-hidden="true"
      >
        {createElement(getCategoryIcon(category, group.type), {
          size: 25,
          strokeWidth: 1.8,
          className: "drop-shadow-[0_2px_1px_rgba(20,30,20,0.18)]",
        })}
      </span>
      <span className="mt-3 block truncate text-sm font-semibold text-ink">
        {category.name}
      </span>
      <span className="mt-1 block text-xs text-muted">
        {hasItems
          ? `${count} ${count === 1 ? "item" : "items"}`
          : "No items yet"}
      </span>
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
      if (product.isActive === false || !product.categoryId) return;
      const categoryId = String(product.categoryId);
      counts.set(categoryId, (counts.get(categoryId) || 0) + 1);
    });
    return counts;
  }, [products]);

  return (
    <section id="categories" aria-labelledby="category-section-title">
      <div className="mb-8 text-center">
        <Reveal>
          <h2
            id="category-section-title"
            className="font-display text-3xl font-bold text-ink md:text-4xl"
          >
            Shop by category
          </h2>
        </Reveal>
        <Reveal delay={80}>
          <p className="mt-2 text-sm text-muted md:text-base">
            Browse the essentials for every room in your home.
          </p>
        </Reveal>
      </div>

      {error || productsError ? (
        <p
          role="alert"
          className="text-center text-sm text-red-700"
        >
          {error || productsError}
        </p>
      ) : !isLoading && !productsLoading && activeCategories.length === 0 ? (
        <p className="rounded-2xl bg-sage/10 px-4 py-8 text-center text-sm text-muted">
          No categories yet
        </p>
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          {categoryGroups.map((group) => {
            const groupCategories = activeCategories.filter(
              (category) => category.type === group.type,
            );
            const visibleCategories = groupCategories.slice(0, 6);
            const loading = isLoading || productsLoading;

            return (
              <section
                key={group.type}
                aria-labelledby={`category-group-${group.type}`}
                className={`rounded-3xl p-4 sm:p-5 md:p-6 ${group.panelClass}`}
              >
                <div className="mb-4 flex items-start justify-between gap-3">
                  <div>
                    <h3
                      id={`category-group-${group.type}`}
                      className="text-xl font-bold text-ink"
                    >
                      {group.title}
                    </h3>
                    <p className="mt-1 text-xs text-muted sm:text-sm">
                      {group.subtitle}
                    </p>
                  </div>
                  {!loading && groupCategories.length > 6 && (
                    <Link
                      to={`/shop?category=${group.type}`}
                      className="shrink-0 rounded-lg px-2 py-1 text-xs font-semibold text-primary transition hover:bg-white/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:text-sm"
                    >
                      View all
                    </Link>
                  )}
                </div>

                {loading ? (
                  <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
                    {Array.from({ length: 6 }, (_, index) => (
                      <CategorySkeleton key={index} />
                    ))}
                  </div>
                ) : groupCategories.length === 0 ? (
                  <p className="rounded-2xl bg-white/60 px-4 py-8 text-center text-sm text-muted">
                    No categories yet
                  </p>
                ) : (
                  <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
                    {visibleCategories.map((category, index) => (
                      <Reveal key={category._id} delay={index * 35}>
                        <CategoryCard
                          category={category}
                          count={
                            productCounts.get(String(category._id)) || 0
                          }
                          group={group}
                        />
                      </Reveal>
                    ))}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}
    </section>
  );
}
