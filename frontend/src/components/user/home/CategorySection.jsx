import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Reveal from "../../common/Reveal";
import { categoriesApi } from "../../../api/modules/categories";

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

  return (
    <section id="categories">
      <div className="mb-8 text-center">
        <Reveal>
          <h2 className="font-display text-4xl font-bold text-ink">
            Browse by category
          </h2>
        </Reveal>
        <Reveal delay={80}>
          <p className="mt-2 text-muted">
            Find everything you need for your home
          </p>
        </Reveal>
      </div>

      {error ? (
        <p role="alert" className="text-center text-sm text-red-700">{error}</p>
      ) : isLoading || productsLoading ? (
        <p role="status" className="text-center text-sm text-muted">
          Loading categories…
        </p>
      ) : productsError ? (
        <p role="alert" className="text-center text-sm text-red-700">
          {productsError}
        </p>
      ) : categories.length ? (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-5">
          {categories.map((category, index) => {
            const image = products.find(
              (product) => product.categoryId === category._id && product.image,
            )?.image;
            const featured = index === 0 || index === 3;

            return (
              <Reveal
                key={category._id}
                delay={160 + index * 50}
                className={featured ? "md:col-span-2 md:row-span-2" : ""}
              >
                <Link
                  to={`/shop?category=${encodeURIComponent(category._id)}`}
                  className="group block h-full overflow-hidden rounded-2xl bg-white shadow-sm transition-all hover:shadow-md"
                >
                  <div
                    className={`relative overflow-hidden bg-sage/10 ${
                      featured ? "aspect-[4/3]" : "aspect-square"
                    }`}
                  >
                    {image && (
                      <img
                        src={image}
                        alt=""
                        className="size-full object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-ink/60 to-transparent" />
                    <div className="absolute bottom-0 left-0 right-0 p-4">
                      <span className="mb-1 inline-block rounded-full bg-white/20 px-2 py-0.5 text-xs font-medium capitalize text-white backdrop-blur-sm">
                        {category.type}
                      </span>
                      <h3
                        className={`font-semibold text-white ${
                          featured ? "text-2xl" : "text-lg"
                        }`}
                      >
                        {category.name}
                      </h3>
                    </div>
                  </div>
                </Link>
              </Reveal>
            );
          })}
        </div>
      ) : (
        <p className="text-center text-sm text-muted">
          No product categories are available yet.
        </p>
      )}

      <Reveal delay={800}>
        <div className="mt-8 text-center">
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-sm font-semibold text-white transition-all hover:bg-primary-hover"
          >
            View All Products
            <svg className="size-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </Link>
        </div>
      </Reveal>
    </section>
  );
}
