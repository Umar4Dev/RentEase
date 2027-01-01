import { Link } from "react-router-dom";
import { Trash2, ShoppingBag, Minus, Plus } from "lucide-react";
import toast from "react-hot-toast";
import { useCart } from "../../context/CartContext";
import { useEffect, useState } from "react";
import { productsApi } from "../../api/modules/products";

export default function Cart() {
  const { items, removeItem, updateItem, totalRent, totalDeposit, count } = useCart();
  const [productsData, setProductsData] = useState({});
  const [loading, setLoading] = useState(true);

  // Fetch product details for all cart items
  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      const productMap = {};
      
      try {
        for (const item of items) {
          if (!productMap[item.product]) {
            const response = await productsApi.getById(item.product);
            productMap[item.product] = response.product;
          }
        }
        setProductsData(productMap);
      } catch (error) {
        console.error("Failed to load product details:", error);
      } finally {
        setLoading(false);
      }
    };

    if (items.length > 0) {
      fetchProducts();
    } else {
      setLoading(false);
    }
  }, [items.length]); // Only refetch when items count changes

  if (items.length === 0) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-4 py-16 text-center">
        <div className="flex size-20 items-center justify-center rounded-full bg-sage">
          <ShoppingBag size={32} strokeWidth={1.5} className="text-primary" />
        </div>
        <h2 className="font-display text-2xl font-semibold text-ink">
          Your cart is empty
        </h2>
        <p className="text-muted">
          Browse our collection and add items to get started
        </p>
        <Link
          to="/shop"
          className="mt-4 rounded-lg bg-primary px-6 py-3 text-sm font-medium text-white transition-opacity hover:opacity-90"
        >
          Browse products
        </Link>
      </div>
    );
  }

  const handleQuantityChange = (item, delta) => {
    const product = productsData[item.product];
    const maxStock = product?.stock || 10;
    const newQuantity = Math.max(1, Math.min(maxStock, item.quantity + delta));
    
    if (newQuantity !== item.quantity) {
      updateItem(item.product, item.tenureMonths, newQuantity, item.tenureMonths);
    }
  };

  const handleTenureChange = (item, newTenure) => {
    updateItem(item.product, item.tenureMonths, item.quantity, newTenure);
  };

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="font-display mb-6 text-3xl font-semibold text-ink">
        Shopping Cart
      </h1>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          {items.map((item) => {
            const itemKey = `${item.product}-${item.tenureMonths}`;
            const product = productsData[item.product];
            const tenureOptions = product?.tenureOptions || [3, 6, 9, 12];
            const maxStock = product?.stock || 10;
            const isAtMaxStock = item.quantity >= maxStock;

            return (
              <div
                key={itemKey}
                className="flex gap-4 rounded-xl border border-line bg-white p-4"
              >
                <div className="size-24 shrink-0 overflow-hidden rounded-lg bg-sage/10">
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.name}
                      className="size-full object-cover"
                    />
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
                  </div>

                  {/* Tenure Selection */}
                  <div>
                    <label htmlFor={`tenure-${itemKey}`} className="mb-1 block text-xs font-medium text-muted">
                      Rental Period
                    </label>
                    <select
                      id={`tenure-${itemKey}`}
                      value={item.tenureMonths}
                      onChange={(e) => handleTenureChange(item, Number(e.target.value))}
                      disabled={loading}
                      className="w-full rounded-lg border border-line bg-white px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 disabled:opacity-50"
                    >
                      {tenureOptions.map((tenure) => (
                        <option key={tenure} value={tenure}>
                          {tenure} {tenure === 1 ? 'month' : 'months'}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Quantity Controls */}
                  <div>
                    <label htmlFor={`quantity-${itemKey}`} className="mb-1 block text-xs font-medium text-muted">
                      Quantity
                    </label>
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleQuantityChange(item, -1)}
                          disabled={item.quantity <= 1 || loading}
                          className="flex size-8 items-center justify-center rounded-lg border border-line bg-white text-ink transition-colors hover:bg-sage disabled:cursor-not-allowed disabled:opacity-40"
                          aria-label="Decrease quantity"
                        >
                          <Minus size={16} />
                        </button>
                        <span className="w-8 text-center text-sm font-medium text-ink">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => handleQuantityChange(item, 1)}
                          disabled={isAtMaxStock || loading}
                          className="flex size-8 items-center justify-center rounded-lg border border-line bg-white text-ink transition-colors hover:bg-sage disabled:cursor-not-allowed disabled:opacity-40"
                          aria-label="Increase quantity"
                        >
                          <Plus size={16} />
                        </button>
                      </div>
                      {isAtMaxStock && (
                        <span className="text-xs text-muted">
                          Only {maxStock} available
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Price and Actions */}
                  <div className="flex items-end justify-between border-t border-line pt-3">
                    <div>
                      <p className="text-sm font-semibold text-ink">
                        ₹{(item.monthlyRent * item.quantity).toLocaleString()}/month
                      </p>
                      <p className="text-xs text-muted">
                        Deposit: ₹{(item.securityDeposit * item.quantity).toLocaleString()}
                      </p>
                    </div>
                    
                    <button
                      onClick={() => {
                        removeItem(item.product, item.tenureMonths);
                        toast.success("Removed from cart");
                      }}
                      className="flex items-center gap-1 text-sm text-red-600 transition-colors hover:text-red-700"
                      aria-label="Remove item"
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

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="sticky top-24 rounded-xl border border-line bg-white p-6">
            <h2 className="mb-4 text-lg font-semibold text-ink">
              Order Summary
            </h2>

            <div className="space-y-3 border-b border-line pb-4">
              <div className="flex justify-between text-sm">
                <span className="text-muted">Items: {count}</span>
                <span className="text-ink">—</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted">Monthly rent</span>
                <span className="font-medium text-ink">₹{totalRent.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted">Refundable deposit</span>
                <span className="font-medium text-ink">₹{totalDeposit.toLocaleString()}</span>
              </div>
            </div>

            <div className="mt-4 flex justify-between border-b border-line pb-4">
              <span className="font-semibold text-ink">Total (first month)</span>
              <span className="font-semibold text-ink">
                ₹{(totalRent + totalDeposit).toLocaleString()}
              </span>
            </div>

            <p className="mt-3 text-xs text-muted">
              Deposit will be refunded when you return the items in good condition
            </p>

            <Link
              to="/checkout"
              className="mt-4 block w-full rounded-lg bg-primary py-3 text-center text-sm font-medium text-white transition-opacity hover:opacity-90"
            >
              Proceed to Checkout
            </Link>

            <Link
              to="/shop"
              className="mt-2 block text-center text-sm text-primary hover:underline"
            >
              Continue shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
