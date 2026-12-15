import { Link } from "react-router-dom";
import { useState } from "react";
import Reveal from "../../../components/common/Reveal";
import ShopProductCard from "../../../components/user/shop/ShopProductCard";

export default function PopularPicks({ products, isLoading, error }) {
  const [showAll, setShowAll] = useState(false);
  const displayedProducts = showAll ? products : products.slice(0, 6);

  return (
    <section className="flex flex-col gap-8 md:gap-10">
      {/* Header */}
      <div className="text-center">
        <Reveal>
          <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-accent/10 px-4 py-2">
            <span className="text-sm font-semibold text-accent">Rental Catalog</span>
          </div>
        </Reveal>
        <Reveal delay={80}>
          <h2 className="font-display text-4xl font-bold text-ink md:text-5xl">
            Explore rentals
          </h2>
        </Reveal>
        <Reveal delay={160}>
          <p className="mt-4 text-lg text-muted">
            Browse products listed in the RentEase catalog
          </p>
        </Reveal>
      </div>

      {/* Products Grid - 3 columns centered */}
      {error ? (
        <p role="alert" className="text-center text-sm text-red-700">{error}</p>
      ) : isLoading ? (
        <p role="status" className="text-center text-sm text-muted">Loading products…</p>
      ) : displayedProducts.length ? (
        <div className="mx-auto grid w-full max-w-5xl gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {displayedProducts.map((product, index) => (
            <Reveal key={product.id} delay={240 + index * 60}>
              <ShopProductCard product={product} />
            </Reveal>
          ))}
        </div>
      ) : (
        <p className="text-center text-sm text-muted">No products available yet.</p>
      )}

      {/* See More Button */}
      {!showAll && products.length > 6 && (
        <Reveal delay={800}>
          <div className="text-center">
            <button
              onClick={() => setShowAll(true)}
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-sm font-semibold text-white transition-all hover:bg-primary-hover"
            >
              See More Products
              <svg className="size-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
          </div>
        </Reveal>
      )}

      {/* Browse All Link */}
      {showAll && (
        <Reveal delay={200}>
          <div className="text-center">
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-sm font-semibold text-white transition-all hover:bg-primary-hover"
            >
              Browse All Products
              <svg className="size-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </Link>
          </div>
        </Reveal>
      )}
    </section>
  );
}