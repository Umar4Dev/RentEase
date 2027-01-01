import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Trash2, ShoppingBag, Minus, Plus } from "lucide-react";
import toast from "react-hot-toast";
import { useCart } from "../../context/CartContext";
import { productsApi } from "../../api/modules/products";

export default function Cart() {
  const { items, removeItem, updateItem, totalRent, totalDeposit, count } = useCart();
  // product id -> latest product, or null if it no longer exists
  const [productsData, setProductsData] = useState({});
  const [loading, setLoading] = useState(true);

  const productIds = [...new Set(items.map((item) => item.product))].sort().join(",");

  // Always check the latest stock, because the saved cart can be out of date
  useEffect(() => {
    let active = true;
    const ids = productIds ? productIds.split(",") : [];

    Promise.all(
      ids.map(async (id) => {
        try {
          const response = await productsApi.getById(id);
          return [id, response.product];
        } catch (error) {
          return [id, error.response?.status === 404 ? null : undefined];
        }
      }),
    ).then((entries) => {
      if (!active) return;
      setProductsData(Object.fromEntries(entries));
      setLoading(false);
    });

    return () => {
      active = false;
    };
  }, [productIds]);

  if (items.length === 0) {
    return (
      <div className="mx-auto mt-[72px] flex max-w-md flex-col items-center gap-4 py-16 text-center">
        <div className="flex size-20 items-center justify-center rounded-full bg-sage">
          <ShoppingBag size={32} strokeWidth={1.5} className="text-primary" />
        </div>
        <h2 className="font-display text-2xl font-semibold text-ink">Your cart is empty</h2>
        <p className="text-muted">Browse our collection and add items to get started</p>
        <Link
          to="/shop"
          className="mt-4 rounded-lg bg-primary px-6 py-3 text-sm font-medium text-white transition-opacity hover:opacity-90"
        >
          Browse products
        </Link>
      </div>
    );
  }

  // The same product can be in the cart with different rental periods
  const quantityInCart = (productId) =>
    items
      .filter((item) => item.product === productId)
      .reduce((sum, item) => sum + item.quantity, 0);

  const getProblem = (item) => {
    const product = productsData[item.product];
    if (product === null || product?.isActive === false) {
      return "This product is unavailable. Please remove it.";
    }
    if (typeof product?.stock !== "number") return "";
    if (product.stock <= 0) return "Out of stock. Please remove it.";
    if (quantityInCart(item.product) > product.stock) {
      return `Only ${product.stock} available. Please reduce the quantity.`;
    }
    return "";
  };

  const hasProblem = items.some((item) => getProblem(item));

  const changeQuantity = (item, delta) => {
    updateItem(item.product, item.tenureMonths, item.quantity + delta, item.tenureMonths);
  };

  return (
    <div className="mx-auto mt-[72px] max-w-4xl px-4 py-8">
      <h1 className="font-display mb-6 text-3xl font-semibold text-ink">Shopping Cart</h1>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          {items.map((item) => {
            const itemKey = `${item.product}-${item.tenureMonths}`;
            const product = productsData[item.product];
            const tenureOptions = product?.tenureOptions || [item.tenureMonths];
            const stock = typeof product?.stock === "number" ? product.stock : null;
            const problem = getProblem(item);
            const atLimit = stock !== null && quantityInCart(item.product) >= stock;

            return (
              <div
                key={itemKey}
                className={`flex gap-4 rounded-xl border bg-white p-4 ${problem ? "border-red-300" : "border-line"}`}
              >
                <div className="size-24 shrink-0 overflow-hidden rounded-lg bg-sage/10">
                  {item.image ? (
                    <img src={item.image} alt={item.name} className="size-full object-cover" />
                  ) : (
                    <div className="flex size-full items-center justify-center">
                      <span className="font-display text-4xl text-primary/20">R</span>
                    </div>
                  )}
                </div>

                <div className="flex flex-1 flex-col gap-3">
                  <div>
                    <h3 className="font-semibold text-ink">{item.name}</h3>
                    <p className="text-sm text-muted">{item.city}</p>
                    {problem && (
                      <p role="alert" className="mt-1 text-sm font-medium text-red-700">
                        {problem}
                      </p>
                    )}
                  </div>

                  <label className="block text-xs font-medium text-muted">
                    Rental Period
                    <select
                      value={item.tenureMonths}
                      onChange={(event) =>
                        updateItem(item.product, item.tenureMonths, item.quantity, Number(event.target.value))
                      }
                      disabled={loading}
                      className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 disabled:opacity-50"
                    >
                      {tenureOptions.map((tenure) => (
                        <option key={tenure} value={tenure}>
                          {tenure} {tenure === 1 ? "month" : "months"}
                        </option>
                      ))}
                    </select>
                  </label>

                  <div>
                    <p className="mb-1 text-xs font-medium text-muted">Quantity</p>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => changeQuantity(item, -1)}
                        disabled={item.quantity <= 1 || loading}
                        className="flex size-8 items-center justify-center rounded-lg border border-line bg-white text-ink hover:bg-sage disabled:cursor-not-allowed disabled:opacity-40"
                        aria-label="Decrease quantity"
                      >
                        <Minus size={16} />
                      </button>
                      <span className="w-8 text-center text-sm font-medium text-ink">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => changeQuantity(item, 1)}
                        disabled={atLimit || loading}
                        className="flex size-8 items-center justify-center rounded-lg border border-line bg-white text-ink hover:bg-sage disabled:cursor-not-allowed disabled:opacity-40"
                        aria-label="Increase quantity"
                      >
                        <Plus size={16} />
                      </button>
                      {atLimit && !problem && (
                        <span className="text-xs text-muted">Only {stock} available</span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-end justify-between border-t border-line pt-3">
                    <div>
                      <p className="text-sm font-semibold text-ink">
                        ₹{(item.monthlyRent * item.quantity).toLocaleString("en-IN")}/month
                      </p>
                      <p className="text-xs text-muted">
                        Deposit: ₹{(item.securityDeposit * item.quantity).toLocaleString("en-IN")}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        removeItem(item.product, item.tenureMonths);
                        toast.success("Removed from cart");
                      }}
                      className="flex items-center gap-1 text-sm text-red-600 hover:text-red-700"
                    >
                      <Trash2 size={16} />
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="lg:col-span-1">
          <div className="sticky top-24 rounded-xl border border-line bg-white p-6">
            <h2 className="mb-4 text-lg font-semibold text-ink">Order Summary</h2>

            <div className="space-y-3 border-b border-line pb-4 text-sm">
              <p className="text-muted">Items: {count}</p>
              <div className="flex justify-between">
                <span className="text-muted">Monthly rent</span>
                <span className="font-medium text-ink">₹{totalRent.toLocaleString("en-IN")}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Refundable deposit</span>
                <span className="font-medium text-ink">₹{totalDeposit.toLocaleString("en-IN")}</span>
              </div>
            </div>

            <div className="mt-4 flex justify-between border-b border-line pb-4 font-semibold text-ink">
              <span>Total (first month)</span>
              <span>₹{(totalRent + totalDeposit).toLocaleString("en-IN")}</span>
            </div>

            <p className="mt-3 text-xs text-muted">
              Deposit will be refunded when you return the items in good condition
            </p>

            {loading || hasProblem ? (
              <button
                type="button"
                disabled
                className="mt-4 w-full cursor-not-allowed rounded-lg bg-primary py-3 text-sm font-medium text-white opacity-50"
              >
                {loading ? "Checking stock…" : "Proceed to Checkout"}
              </button>
            ) : (
              <Link
                to="/checkout"
                className="mt-4 block w-full rounded-lg bg-primary py-3 text-center text-sm font-medium text-white hover:opacity-90"
              >
                Proceed to Checkout
              </Link>
            )}

            <Link to="/shop" className="mt-2 block text-center text-sm text-primary hover:underline">
              Continue shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}