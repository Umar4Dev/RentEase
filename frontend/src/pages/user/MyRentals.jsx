import { useCallback, useEffect, useState } from "react";
import api from "../../api/axios";

const statusColor = {
  pending: "bg-yellow-100 text-yellow-800",
  active: "bg-green-100 text-green-800",
  extended: "bg-blue-100 text-blue-800",
  returned: "bg-gray-200 text-gray-700",
  cancelled: "bg-red-100 text-red-700",
};

export default function MyRentals() {
  // TODO: Add code for managing active rentals
  // Features needed:
  // - Display active rentals (pending, active, extended status)
  // - Show rental details (items, delivery date, end date, monthly rent, deposit)
  // - Cancel pending rentals
  // - Extend active rentals
  // - Request maintenance for active rentals (link to maintenance page)
  // - View rental status (pending → active → returned/cancelled)
  
  const [rentals, setRentals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const load = useCallback(async () => {
    const { data } = await api.get("/rentals/my");
    setRentals(data.rentals);
    setLoading(false);
  }, []);

  useEffect(() => {
    load().catch(() => setLoading(false));
  }, [load]);

  const act = async (request) => {
    setMessage("");
    try {
      await request();
      await load();
    } catch (err) {
      setMessage(err.response?.data?.message || "Something went wrong");
    }
  };

  if (loading) return <p className="p-6 text-gray-500">Loading...</p>;

  return (
    <div className="mx-auto max-w-3xl p-4">
      <h1 className="mb-4 text-2xl font-bold">My rentals</h1>
      {message && <p className="mb-3 text-sm text-red-600">{message}</p>}
      {rentals.length === 0 && <p className="text-gray-500">No rentals yet.</p>}

      <div className="space-y-4">
        {rentals.map((r) => (
          <div key={r._id} className="rounded bg-white p-4 shadow">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">
                Ordered {new Date(r.createdAt).toLocaleDateString()}
              </p>
              <span
                className={`rounded px-2 py-1 text-xs font-medium ${statusColor[r.status]}`}
              >
                {r.status}
              </span>
            </div>

            <ul className="mt-2 text-sm">
              {r.items.map((i, idx) => (
                <li key={idx}>
                  {i.product?.name} × {i.quantity} · {i.tenureMonths} months · ₹
                  {i.monthlyRent}/month
                </li>
              ))}
            </ul>

            <p className="mt-2 text-sm text-gray-600">
              Delivery: {new Date(r.deliveryDate).toLocaleDateString()},{" "}
              {r.deliveryAddress.line1}, {r.deliveryAddress.city}
            </p>
            {r.endDate && (
              <p className="text-sm text-gray-600">
                Ends: {new Date(r.endDate).toLocaleDateString()}
              </p>
            )}
            <p className="mt-1 text-sm font-semibold">
              ₹{r.totalMonthlyRent}/month · Deposit ₹{r.totalDeposit}
            </p>

            <div className="mt-3 flex gap-2">
              {r.status === "pending" && (
                <button
                  onClick={() => act(() => api.put(`/rentals/${r._id}/cancel`))}
                  className="rounded border border-red-300 px-3 py-1 text-sm text-red-600"
                >
                  Cancel
                </button>
              )}
              {["active", "extended"].includes(r.status) && (
                <button
                  onClick={() =>
                    act(() =>
                      api.put(`/rentals/${r._id}/extend`, { months: 3 }),
                    )
                  }
                  className="rounded border px-3 py-1 text-sm"
                >
                  Extend 3 months
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
