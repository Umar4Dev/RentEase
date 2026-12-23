import { Link, useNavigate } from "react-router-dom";
import { Heart } from "lucide-react";
import { formatINR } from "../../../data/products";
import { useCart } from "../../../context/CartContext";
import { useAuth } from "../../../context/AuthContext";
import { useWishlist } from "../../../context/WishlistContext";
import { requestLogin } from "../../../utils/authPrompt";

export default function ShopProductCard({ product }) {
  const { items, addItem, removeItem } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const tenureMonths = product.tenureOptions?.[0] ?? 3;
  const isInCart = items.some(
    (item) => item.product === product.id && item.tenureMonths === tenureMonths,
  );
  const { productIds, toggleWishlist } = useWishlist();
  const isWishlisted = productIds.includes(product.id);
  console.log(items.image, "items");
  const addToCart = () => {
    const addProduct = () => {
      addItem({
        product: product.id,
        name: product.name,
        city: product.city,
        image: product.image,
        monthlyRent: product.price,
        securityDeposit: product.deposit,
        tenureMonths,
        quantity: 1,
      });
    };

    if (isInCart) {
      removeItem(product.id, tenureMonths);
      return;
    }

    if (!user) {
      requestLogin(() => {
        addProduct();
        navigate("/cart");
      });
      return;
    }

    addProduct();
  };
  return (
    <div className="group flex h-full flex-col overflow-hidden rounded-xl bg-white shadow-sm transition-all hover:shadow-md">
      {/* Product Image */}
      <Link
        to={`/product/${product.id}`}
        className="relative aspect-[4/3] w-full overflow-hidden bg-sage/10"
      >
        {/* Badge */}
        {product.inStock ? (
          <div className="absolute left-3 top-3 z-10 rounded-lg bg-primary px-2.5 py-1 text-xs font-semibold text-white">
            In stock
          </div>
        ) : (
          <div className="absolute left-3 top-3 z-10 rounded-lg bg-muted px-2.5 py-1 text-xs font-semibold text-white">
            Limited
          </div>
        )}

        {/* Wishlist */}
        <button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleWishlist(product.id);
          }}
          className="absolute right-3 top-3 z-10 flex size-9 items-center justify-center rounded-full bg-white transition-all hover:bg-primary hover:text-white"
          aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
          aria-pressed={isWishlisted}
        >
          <Heart
            size={18}
            strokeWidth={2}
            fill={isWishlisted ? "currentColor" : "none"}
          />
        </button>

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

      {/* Product Info */}
      <div className="flex flex-1 flex-col p-4">
        {/* Category */}
        <p className="text-xs uppercase tracking-wide text-muted">
          {product.categoryLabel || "FURNITURE"}
        </p>

        {/* Name */}
        <Link to={`/product/${product.id}`}>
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
            onClick={addToCart}
            disabled={!product.inStock}
            aria-pressed={isInCart}
            className="flex-[2] rounded-lg bg-primary py-2.5 text-sm font-semibold text-white transition-all hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
          >
            {!product.inStock
              ? "Unavailable"
              : isInCart
                ? "Remove from Cart"
                : "Add to Cart"}
          </button>
          <Link
            to={`/product/${product.id}`}
            className="flex flex-1 items-center justify-center rounded-lg border-2 border-line py-2.5 text-sm font-semibold text-ink transition-all hover:border-primary hover:text-primary"
          >
            Details
          </Link>
        </div>
      </div>
    </div>
  );
}
