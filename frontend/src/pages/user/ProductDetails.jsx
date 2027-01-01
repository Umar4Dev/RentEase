import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Truck } from "lucide-react";
import toast from "react-hot-toast";
import { productsApi } from "../../api/modules/products";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";
import { formatINR } from "../../data/products";
import { requestLogin } from "../../utils/authPrompt";
import { toProductView } from "../../utils/productView";

// key resets image, tenure and loading state when the product changes
export default function ProductDetails() {
  const { productId } = useParams();
  return <ProductView key={productId} productId={productId} />;
}

function ProductView({ productId }) {
  const { items, addItem, removeItem } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedImage, setSelectedImage] = useState(0);
  const [chosenTenure, setChosenTenure] = useState(null);

  useEffect(() => {
    let active = true;
    const request = productId
      ? productsApi.getById(productId).then((data) => data.product)
      : productsApi.list({ limit: 1 }).then((data) => data.products[0]);

    request
      .then((result) => {
        if (active && result) setProduct(toProductView(result));
      })
      .catch((requestError) => {
        if (active) {
          setError(
            requestError.response?.data?.message ||
            "Unable to load this product. Please try again.",
          );
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [productId]);

  if (isLoading) {
    return (
      <p role="status" className="py-16 text-center text-sm text-muted">
        Loading product…
      </p>
    );
  }

  if (error || !product) {
    return (
      <div className="px-4 py-16 text-center">
        <p role="alert" className="text-lg font-semibold text-ink">
          {error || "Product not found"}
        </p>
        <Link to="/shop" className="mt-3 inline-block text-sm text-primary">
          Back to shop
        </Link>
      </div>
    );
  }

  const images = product.images?.length
    ? product.images
    : [product.image].filter(Boolean);
  const tenures = product.tenureOptions ?? [];
  const cartItem = items.find((item) => item.product === product.id);
  const tenure = chosenTenure ?? cartItem?.tenureMonths ?? tenures[0];
  const rent = product.price;
  const deposit = product.deposit ?? 0;

  const addProduct = (months) =>
    addItem({
      product: product.id,
      name: product.name,
      city: product.city,
      image: product.image,
      monthlyRent: rent,
      securityDeposit: deposit,
      tenureMonths: months,
      quantity: 1,
    });

  const selectTenure = (months) => {
    setChosenTenure(months);
    // already in cart: move it to the new plan
    if (cartItem && cartItem.tenureMonths !== months) {
      removeItem(product.id, cartItem.tenureMonths);
      addProduct(months);
    }
  };

  const handleCart = () => {
    if (cartItem) {
      removeItem(product.id, cartItem.tenureMonths);
      toast.success("Removed from cart");
    } else if (!user) {
      requestLogin(() => {
        addProduct(tenure);
        toast.success("Added to cart");
        navigate("/cart");
      });
    } else {
      addProduct(tenure);
      toast.success("Added to cart");
    }
  };

  let buttonLabel = "Add to cart";
  if (cartItem) buttonLabel = "Remove from cart";
  else if (!product.inStock || !tenure) buttonLabel = "Out of stock";

  return (
    <main className="min-h-screen bg-white mt-[72px]">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-0">
        <Link
          to="/shop"
          className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-ink hover:text-primary"
        >
          <ArrowLeft size={17} />
          Back to shop
        </Link>

        <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
          {/* Gallery */}
          <div className="min-w-0">
            <div className="aspect-[4/3] overflow-hidden rounded-2xl bg-sage">
              {images.length > 0 && (
                <img
                  src={images[selectedImage]}
                  alt={product.name}
                  className="size-full object-cover"
                />
              )}
            </div>

            {images.length > 1 && (
              <div className="mt-3 flex gap-3 overflow-x-auto">
                {images.map((src, index) => (
                  <button
                    key={src}
                    type="button"
                    onClick={() => setSelectedImage(index)}
                    aria-label={`Show image ${index + 1}`}
                    aria-pressed={selectedImage === index}
                    className={`size-20 shrink-0 overflow-hidden rounded-xl border-2 ${selectedImage === index ? "border-primary" : "border-transparent"
                      }`}
                  >
                    <img src={src} alt="" className="size-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details */}
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">
              {product.categoryLabel}
              {product.city && ` · ${product.city}`}
            </p>
            <h1 className="mt-2 text-2xl font-semibold leading-tight text-ink sm:text-3xl">
              {product.name}
            </h1>

            <p className="mt-4">
              <span className="text-3xl font-bold text-primary">{formatINR(rent)}</span>
              <span className="text-sm text-muted"> / month</span>
            </p>

            {tenures.length > 0 && (
              <fieldset className="mt-5">
                <legend className="mb-2 text-sm font-semibold text-ink">Rental tenure</legend>
                <div className="flex flex-wrap gap-2">
                  {tenures.map((months) => (
                    <button
                      key={months}
                      type="button"
                      onClick={() => selectTenure(months)}
                      aria-pressed={tenure === months}
                      className={`rounded-full border px-5 py-2 text-sm font-medium transition-colors ${tenure === months
                        ? "border-primary bg-primary text-white"
                        : "border-line text-ink hover:border-primary"
                        }`}
                    >
                      {months} months
                    </button>
                  ))}
                </div>
              </fieldset>
            )}

            {tenure && (
              <dl className="mt-5 space-y-2 rounded-2xl bg-sage p-4 text-sm">
                <div className="flex justify-between gap-3 font-semibold">
                  <dt className="text-ink">First month (rent + deposit)</dt>
                  <dd className="text-primary">{formatINR(rent + deposit)}</dd>
                </div>
                {tenure > 1 && (
                  <div className="flex justify-between gap-3">
                    <dt className="text-muted">Next {tenure - 1} months</dt>
                    <dd className="text-ink">{formatINR(rent)} / month</dd>
                  </div>
                )}
                {deposit > 0 && (
                  <div className="border-t border-line pt-2 text-xs text-muted">
                    {/* confirm this refund rule with your business */}
                    {formatINR(deposit)} deposit is refunded after return, minus any damage.
                  </div>
                )}
              </dl>
            )}

            <button
              type="button"
              onClick={handleCart}
              disabled={!cartItem && (!product.inStock || !tenure)}
              className={`mt-5 w-full rounded-xl border border-primary py-3 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${cartItem
                ? "bg-white text-primary hover:bg-sage"
                : "bg-primary text-white hover:bg-primary-hover"
                }`}
            >
              {buttonLabel}
            </button>

            <p className="mt-3 flex items-center justify-center gap-2 text-xs text-muted">
              <Truck size={15} />
              Scheduled delivery and pickup
            </p>

            {product.description && (
              <div className="mt-6 border-t border-line pt-5">
                <h2 className="text-sm font-semibold text-ink">About this product</h2>
                <p className="mt-2 whitespace-pre-line text-sm leading-6 text-muted">
                  {product.description}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}