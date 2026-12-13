import { useState } from "react";
import { Link } from "react-router-dom";
import { Trash2, ShoppingBag } from "lucide-react";
// import { useCart } from "../../context/CartContext";

export default function Cart() {
  // Mock data for testing - replace with useCart() when backend is ready
  const [items, setItems] = useState([
    {
      product: "1",
      name: "3-Seater Premium Linen Sofa",
      city: "Mumbai",
      image: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800&q=80",
      monthlyRent: 1999,
      securityDeposit: 3800,
      tenureMonths: 6,
      quantity: 1,
    },
    {
      product: "4",
      name: "260L Frost-Free Double Door Fridge",
      city: "Bangalore",
      image: "https://images.unsplash.com/photo-1571175443880-49e1d25b2bc5?w=800&q=80",
      monthlyRent: 1099,
      securityDeposit: 2100,
      tenureMonths: 12,
      quantity: 1,
    },
    {
      product: "2",
      name: "Sheesham Queen Size Bed",
      city: "Pune",
      image: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=800&q=80",
      monthlyRent: 1699,
      securityDeposit: 3200,
      tenureMonths: 6,
      quantity: 1,
    },
  ]);

  const removeItem = (productId, tenure) => {
    setItems(items.filter((item) => !(item.product === productId && item.tenureMonths === tenure)));
  };

  const totalRent = items.reduce((sum, item) => sum + item.monthlyRent * item.quantity, 0);
  const totalDeposit = items.reduce((sum, item) => sum + item.securityDeposit * item.quantity, 0);
  const count = items.length;

  // const { items, removeItem, totalRent, totalDeposit, count } = useCart();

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
          to="/"
          className="mt-4 rounded-lg bg-primary px-6 py-3 text-sm font-medium text-white transition-opacity hover:opacity-90"
        >
          Browse products
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="font-display mb-6 text-3xl font-semibold text-ink">
        Shopping Cart
      </h1>

      <div className="grid gap-6 lg:grid-cols-3">

        <div className="space-y-4 lg:col-span-2">
          {items.map((item, idx) => (
            <div
              key={`${item.product}-${item.tenureMonths}-${idx}`}
              className="flex gap-4 rounded-xl border border-line bg-white p-4"
            >
              <div className="size-24 shrink-0 overflow-hidden rounded-lg bg-sage/10">
                <img
                  src={item.image}
                  alt={item.name}
                  className="size-full object-cover"
                />
              </div>

              <div className="flex flex-1 flex-col justify-between">
                <div>
                  <h3 className="font-semibold text-ink">{item.name}</h3>
                  <p className="text-sm text-muted">{item.city}</p>
                  <p className="mt-1 text-sm text-muted">
                    {item.tenureMonths} months · Qty: {item.quantity}
                  </p>
                </div>

                <div className="mt-2 flex items-end justify-between">
                  <div>
                    <p className="text-sm font-semibold text-ink">
                      ₹{(item.monthlyRent * item.quantity).toLocaleString()}/month
                    </p>
                    <p className="text-xs text-muted">
                      Deposit: ₹{(item.securityDeposit * item.quantity).toLocaleString()}
                    </p>
                  </div>
                  <button
                    onClick={() => removeItem(item.product, item.tenureMonths)}
                    className="flex items-center gap-1 text-sm text-red-600 transition-colors hover:text-red-700"
                    aria-label="Remove item"
                  >
                    <Trash2 size={16} />
                    Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>


        <div className="lg:col-span-1">
          <div className="sticky top-6 rounded-xl border border-line bg-white p-6">
            <h2 className="mb-4 text-lg font-semibold text-ink">
              Order Summary
            </h2>

            <div className="space-y-3 border-b border-line pb-4">
              <div className="flex justify-between text-sm">
                <span className="text-muted">Items ({count})</span>
                <span className="text-ink">—</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted">Monthly rent</span>
                <span className="font-medium text-ink">₹{totalRent}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted">Refundable deposit</span>
                <span className="font-medium text-ink">₹{totalDeposit}</span>
              </div>
            </div>

            <div className="mt-4 flex justify-between border-b border-line pb-4">
              <span className="font-semibold text-ink">Total (first month)</span>
              <span className="font-semibold text-ink">
                ₹{totalRent + totalDeposit}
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
              to="/"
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
