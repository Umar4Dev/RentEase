import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Calendar, MapPin, Package } from "lucide-react";
import toast from "react-hot-toast";
import { rentalsApi } from "../../api/modules/rentals";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";
import { requestLogin } from "../../utils/authPrompt";

export default function Checkout() {
  const { user, isLoading: isAuthLoading } = useAuth();
  const { items, clearCart, totalRent, totalDeposit } = useCart();
  const navigate = useNavigate();
  const [deliveryDate, setDeliveryDate] = useState("");
  const [address, setAddress] = useState({
    line1: "",
    city: "",
    state: "",
    pincode: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const isCustomer = Boolean(
    user && (user.roles || [user.role]).includes("user"),
  );

  const today = new Date().toISOString().split("T")[0];

  const handleChange = (e) =>
    setAddress({ ...address, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!user || !(user.roles || [user.role]).includes("user")) {
      setError("Sign in with a customer account before placing a rental.");
      return;
    }

    setLoading(true);

    try {
      const data = await rentalsApi.create({
        items: items.map(({ product, quantity, tenureMonths }) => ({
          product,
          quantity,
          tenureMonths,
        })),
        deliveryDate,
        deliveryAddress: address,
      });
      clearCart();
      toast.success("Order placed successfully!");
      navigate("/order-confirmed", { state: { rental: data.rental } });
    } catch (requestError) {
      const errorMsg = requestError.response?.data?.message || "Could not place the rental. Please try again.";
      toast.error(errorMsg);
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-md py-16 text-center">
        <Package size={48} className="mx-auto mb-4 text-muted" />
        <p className="text-lg text-muted">Your cart is empty.</p>
        <Link to="/shop" className="mt-4 inline-block text-primary hover:underline">
          Browse Products
        </Link>
      </div>
    );
  }

  if (isAuthLoading) {
    return (
      <p role="status" className="py-16 text-center text-sm text-muted">
        Checking your sign-in…
      </p>
    );
  }

  if (!isCustomer) {
    return (
      <div className="mx-auto max-w-md py-16 text-center">
        <Package size={48} className="mx-auto mb-4 text-muted" />
        <h1 className="text-2xl font-semibold text-ink">Sign in to continue</h1>
        <p className="mt-2 text-sm text-muted">
          Rental requests and delivery details are available only to signed-in
          customer accounts. Your cart will stay in this browser.
        </p>
        <button
          type="button"
          onClick={() => requestLogin()}
          className="mt-6 rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-white hover:bg-primary-hover"
        >
          Sign in with a customer account
        </button>
        <Link
          to="/cart"
          className="mt-4 block text-sm text-primary hover:underline"
        >
          Back to cart
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="mb-6 text-3xl font-bold text-ink">Checkout</h1>

      {error && (
        <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Checkout Form */}
        <form onSubmit={handleSubmit} className="space-y-6 lg:col-span-2">
          {/* Delivery Date */}
          <div className="rounded-xl border border-line bg-white p-6">
            <div className="mb-4 flex items-center gap-2">
              <Calendar size={20} className="text-primary" />
              <h2 className="text-lg font-semibold text-ink">Delivery Date</h2>
            </div>
            <input
              type="date"
              required
              min={today}
              value={deliveryDate}
              onChange={(e) => setDeliveryDate(e.target.value)}
              className="w-full rounded-lg border border-line px-4 py-3 text-sm text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
            <p className="mt-2 text-xs text-muted">Select your preferred delivery date</p>
          </div>

          {/* Delivery Address */}
          <div className="rounded-xl border border-line bg-white p-6">
            <div className="mb-4 flex items-center gap-2">
              <MapPin size={20} className="text-primary" />
              <h2 className="text-lg font-semibold text-ink">Delivery Address</h2>
            </div>
            <div className="space-y-4">
              <input
                name="line1"
                placeholder="Flat, Building, Street Address"
                required
                value={address.line1}
                onChange={handleChange}
                className="w-full rounded-lg border border-line px-4 py-3 text-sm text-ink placeholder:text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
              <div className="grid grid-cols-2 gap-4">
                <input
                  name="city"
                  placeholder="City"
                  required
                  value={address.city}
                  onChange={handleChange}
                  className="rounded-lg border border-line px-4 py-3 text-sm text-ink placeholder:text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
                <input
                  name="state"
                  placeholder="State"
                  value={address.state}
                  onChange={handleChange}
                  className="rounded-lg border border-line px-4 py-3 text-sm text-ink placeholder:text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
              <input
                name="pincode"
                placeholder="Pincode"
                value={address.pincode}
                onChange={handleChange}
                className="w-full rounded-lg border border-line px-4 py-3 text-sm text-ink placeholder:text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-primary py-3 font-semibold text-white transition-all hover:bg-primary-hover disabled:opacity-50"
          >
            {loading ? "Placing Order..." : "Place Rental Order"}
          </button>
          <p role="note" className="text-center text-xs text-muted">
            Online and recurring monthly payments are not enabled yet. This
            submits a rental request; no payment is collected here.
          </p>
        </form>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="sticky top-6 rounded-xl border border-line bg-white p-6">
            <h2 className="mb-4 text-lg font-semibold text-ink">Order Summary</h2>

            {/* Items */}
            <div className="mb-4 space-y-3 border-b border-line pb-4">
              {items.map((item, idx) => (
                <div key={idx} className="flex justify-between text-sm">
                  <div className="flex-1">
                    <p className="font-medium text-ink">{item.name}</p>
                    <p className="text-xs text-muted">
                      {item.quantity} × {item.tenureMonths} months
                    </p>
                  </div>
                  <p className="font-medium text-ink">₹{item.monthlyRent.toLocaleString()}</p>
                </div>
              ))}
            </div>

            {/* Totals */}
            <div className="space-y-3 border-b border-line pb-4">
              <div className="flex justify-between text-sm">
                <span className="text-muted">Monthly Rent</span>
                <span className="font-medium text-ink">₹{totalRent.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted">Refundable Deposit</span>
                <span className="font-medium text-ink">₹{totalDeposit.toLocaleString()}</span>
              </div>
            </div>

            <div className="mt-4 flex justify-between">
              <span className="font-semibold text-ink">Total (First Month)</span>
              <span className="text-xl font-bold text-primary">
                ₹{(totalRent + totalDeposit).toLocaleString()}
              </span>
            </div>

            <p className="mt-4 text-xs text-muted">
              * Deposit will be refunded when you return the items in good condition
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
