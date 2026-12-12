import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";
import { useCart } from "../../context/CartContext";

export default function Checkout() {
  // TODO: Add code for checkout process
  // Features needed:
  // - Delivery date selection (must be today or future)
  // - Delivery location/address form
  // - Display order summary (items, monthly rent, deposit)
  // - Place rental order API call
  // - Clear cart after successful order
  // - Redirect to My Rentals page
  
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

  const today = new Date().toISOString().split("T")[0];

  const handleChange = (e) =>
    setAddress({ ...address, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await api.post("/rentals", {
        items: items.map((i) => ({
          product: i.product,
          quantity: i.quantity,
          tenureMonths: i.tenureMonths,
        })),
        deliveryDate,
        deliveryAddress: address,
      });
      clearCart();
      navigate("/my-rentals");
    } catch (err) {
      setError(err.response?.data?.message || "Could not place the order");
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0) {
    return <p className="p-6 text-gray-500">Your cart is empty.</p>;
  }

  return (
    <div className="mx-auto max-w-xl p-4">
      <h1 className="mb-4 text-2xl font-bold">Checkout</h1>
      {error && (
        <p className="mb-4 rounded bg-red-50 p-3 text-sm text-red-600">
          {error}
        </p>
      )}

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded bg-white p-6 shadow"
      >
        <label className="block text-sm font-medium">Delivery date</label>
        <input
          type="date"
          required
          min={today}
          value={deliveryDate}
          onChange={(e) => setDeliveryDate(e.target.value)}
          className="w-full rounded border px-3 py-2"
        />

        <input
          name="line1"
          placeholder="Address (flat, building, area)"
          required
          value={address.line1}
          onChange={handleChange}
          className="w-full rounded border px-3 py-2"
        />
        <div className="grid grid-cols-2 gap-3">
          <input
            name="city"
            placeholder="City"
            required
            value={address.city}
            onChange={handleChange}
            className="rounded border px-3 py-2"
          />
          <input
            name="state"
            placeholder="State"
            value={address.state}
            onChange={handleChange}
            className="rounded border px-3 py-2"
          />
        </div>
        <input
          name="pincode"
          placeholder="Pincode"
          value={address.pincode}
          onChange={handleChange}
          className="w-full rounded border px-3 py-2"
        />

        <div className="border-t pt-3 text-sm">
          <p className="flex justify-between">
            <span>Monthly rent</span>
            <b>₹{totalRent}</b>
          </p>
          <p className="flex justify-between">
            <span>Refundable deposit</span>
            <b>₹{totalDeposit}</b>
          </p>
        </div>

        <button
          disabled={loading}
          className="w-full rounded bg-indigo-600 py-3 text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          {loading ? "Placing order..." : "Place rental order"}
        </button>
      </form>
    </div>
  );
}
