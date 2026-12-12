import { Link } from "react-router-dom";
import { Heart } from "lucide-react";
import { formatINR } from "../../data/products";

export default function ProductCard({ product }) {
  return (
    <div className="group flex h-full flex-col overflow-hidden rounded-xl bg-white shadow-sm transition-all hover:shadow-md">
      {/* Product Image */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-sage/10">
        {/* Badge */}
        {product.inStock ? (
          <div className="absolute left-3 top-3 z-10 rounded-lg bg-primary px-2.5 py-1 text-xs font-medium text-white">
            In stock
          </div>
        ) : (
          <div className="absolute left-3 top-3 z-10 rounded-lg bg-muted px-2.5 py-1 text-xs font-medium text-white">
            Limited
          </div>
        )}

        {/* Wishlist */}
        <button
          onClick={(e) => {
            e.preventDefault();
          }}
          className="absolute right-3 top-3 z-10 flex size-9 items-center justify-center rounded-full bg-white transition-all hover:bg-primary hover:text-white"
          aria-label="Add to wishlist"
        >
          <Heart size={18} strokeWidth={2} />
        </button>

        <Link to={`/products/${product.id}`}>
          {product.image ? (
            <img
              src={product.image}
              alt={product.name}
              className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex size-full items-center justify-center">
              <span className="font-display text-6xl text-primary/10">R</span>
            </div>
          )}
        </Link>
      </div>

      {/* Product Info */}
      <div className="flex flex-1 flex-col p-4">
        {/* Category */}
        <p className="text-xs uppercase tracking-wide text-muted">
          {product.category || "FURNITURE"}
        </p>

        {/* Name */}
        <Link to={`/products/${product.id}`}>
          <h3 className="mt-1 line-clamp-2 font-semibold text-ink transition-colors group-hover:text-primary">
            {product.name}
          </h3>
        </Link>

        {/* Pricing */}
        <div className="mt-auto pt-3">
          <div className="flex items-baseline gap-1">
            <span className="font-display text-xl font-bold text-ink">
              {formatINR(product.price)}
            </span>
            <span className="text-xs text-muted">/ month</span>
          </div>
          <p className="mt-1 text-xs text-muted">
            Deposit {formatINR(product.deposit || product.price * 2)}
          </p>
        </div>

        {/* Buttons */}
        <div className="mt-3 flex gap-2">
          <button
            onClick={(e) => {
              e.preventDefault();
            }}
            className="flex-[2] rounded-lg bg-primary py-2.5 text-sm font-semibold text-white transition-all hover:bg-primary-hover"
          >
            Add to Bag
          </button>
          <Link
            to={`/products/${product.id}`}
            className="flex flex-1 items-center justify-center rounded-lg border-2 border-line py-2.5 text-sm font-semibold text-ink transition-all hover:border-primary hover:text-primary"
          >
            Details
          </Link>
        </div>
      </div>
    </div>
  );
}
