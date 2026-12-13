import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Calendar, MapPin, Package } from "lucide-react";
// import api from "../../api/axios";
// import { useCart } from "../../context/CartContext";

export default function Checkout() {
  // Mock data for testing
  const items = [
    { name: "3-Seater Premium Linen Sofa", quantity: 1, tenureMonths: 6, monthlyRent: 1999 },
    { name: "260L Frost-Free Double Door Fridge", quantity: 1, tenureMonths: 12, monthlyRent: 1099 },
  ];
  const totalRent = 3098;
  const totalDeposit = 5900;
  
  // const { items, clearCart, totalRent, totalDeposit } = useCart();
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

  const today = new Date().toISOString().split("T")[0];

  const handleChange = (e) =>
    setAddress({ ...address, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    
    // Mock success - replace with actual API call
    setTimeout(() => {
      // clearCart();
      navigate("/order-confirmed");
    }, 1000);
    
    // Real API call (uncomment when backend is ready)
    // try {
    //   await api.post("/rentals", {
    //     items: items.map((i) => ({
    //       product: i.product,
    //       quantity: i.quantity,
    //       tenureMonths: i.tenureMonths,
    //     })),
    //     deliveryDate,
    //     deliveryAddress: address,
    //   });
    //   clearCart();
    //   navigate("/order-confirmed");
    // } catch (err) {
    //   setError(err.response?.data?.message || "Could not place the order");
    // } finally {
    //   setLoading(false);
    // }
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
