import { useState } from "react";
import { Link } from "react-router-dom";
import { Package, Calendar, MapPin, Clock } from "lucide-react";
// import { useCallback, useEffect } from "react";
// import api from "../../api/axios";

const statusConfig = {
  pending: { bg: "bg-yellow-50", text: "text-yellow-700", border: "border-yellow-200", label: "Pending" },
  active: { bg: "bg-green-50", text: "text-green-700", border: "border-green-200", label: "Active" },
  extended: { bg: "bg-blue-50", text: "text-blue-700", border: "border-blue-200", label: "Extended" },
  returned: { bg: "bg-gray-50", text: "text-gray-700", border: "border-gray-200", label: "Returned" },
  cancelled: { bg: "bg-red-50", text: "text-red-700", border: "border-red-200", label: "Cancelled" },
};

export default function MyRentals() {
  // Mock data for testing
  const [rentals] = useState([
    {
      _id: "1",
      status: "active",
      createdAt: "2024-01-15T10:30:00Z",
      deliveryDate: "2024-01-20T00:00:00Z",
      endDate: "2024-07-20T00:00:00Z",
      items: [
        {
          product: { name: "3-Seater Premium Linen Sofa", image: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800&q=80" },
          quantity: 1,
          tenureMonths: 6,
          monthlyRent: 1999,
        },
        {
          product: { name: "Wooden Study Table", image: "https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?w=800&q=80" },
          quantity: 1,
          tenureMonths: 6,
          monthlyRent: 699,
        },
      ],
      deliveryAddress: { line1: "123 MG Road", city: "Mumbai", state: "Maharashtra" },
      totalMonthlyRent: 2698,
      totalDeposit: 5200,
    },
    {
      _id: "2",
      status: "pending",
      createdAt: "2024-02-05T14:20:00Z",
      deliveryDate: "2024-02-10T00:00:00Z",
      items: [
        {
          product: { name: "260L Frost-Free Double Door Fridge", image: "https://images.unsplash.com/photo-1571175443880-49e1d25b2bc5?w=800&q=80" },
          quantity: 1,
          tenureMonths: 12,
          monthlyRent: 1099,
        },
      ],
      deliveryAddress: { line1: "45 Park Street", city: "Pune", state: "Maharashtra" },
      totalMonthlyRent: 1099,
      totalDeposit: 2100,
    },
    {
      _id: "3",
      status: "returned",
      createdAt: "2023-10-10T09:00:00Z",
      deliveryDate: "2023-10-15T00:00:00Z",
      endDate: "2024-01-15T00:00:00Z",
      items: [
        {
          product: { name: "43-inch 4K Smart LED TV", image: "https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=800&q=80" },
          quantity: 1,
          tenureMonths: 3,
          monthlyRent: 999,
        },
      ],
      deliveryAddress: { line1: "78 MG Road", city: "Bangalore", state: "Karnataka" },
      totalMonthlyRent: 999,
      totalDeposit: 1900,
    },
  ]);

  const [loading] = useState(false);
  const [message, setMessage] = useState("");

  // Real API calls (uncomment when backend is ready)
  // const load = useCallback(async () => {
  //   const { data } = await api.get("/rentals/my");
  //   setRentals(data.rentals);
  //   setLoading(false);
  // }, []);

  // useEffect(() => {
  //   load().catch(() => setLoading(false));
  // }, [load]);

  // const act = async (request) => {
  //   setMessage("");
  //   try {
  //     await request();
  //     await load();
  //   } catch (err) {
  //     setMessage(err.response?.data?.message || "Something went wrong");
  //   }
  // };

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="text-center">
          <div className="mb-4 inline-block size-12 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-muted">Loading your rentals...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-ink">My Rentals</h1>
        <p className="mt-2 text-muted">View and manage your active and past rental orders</p>
      </div>

      {message && (
        <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {message}
        </div>
      )}

      {rentals.length === 0 ? (
        <div className="rounded-xl border border-line bg-white p-12 text-center">
          <Package size={48} className="mx-auto mb-4 text-muted" />
          <h2 className="mb-2 text-xl font-semibold text-ink">No rentals yet</h2>
          <p className="mb-6 text-muted">Start renting furniture and appliances today</p>
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 font-semibold text-white transition-all hover:bg-primary-hover"
          >
            <Package size={18} />
            Browse Products
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {rentals.map((rental) => {
            const config = statusConfig[rental.status];
            return (
              <div key={rental._id} className="overflow-hidden rounded-xl border border-line bg-white">
                {/* Header */}
                <div className="flex items-center justify-between border-b border-line bg-sage/5 px-6 py-4">
                  <div className="flex items-center gap-4">
                    <Calendar size={18} className="text-muted" />
                    <div>
                      <p className="text-sm font-medium text-ink">
                        Order placed on {new Date(rental.createdAt).toLocaleDateString("en-IN", { 
                          year: "numeric", 
                          month: "long", 
                          day: "numeric" 
                        })}
                      </p>
                      <p className="text-xs text-muted">Order ID: #{rental._id}</p>
                    </div>
                  </div>
                  <span
                    className={`rounded-full border px-3 py-1 text-xs font-semibold ${config.bg} ${config.text} ${config.border}`}
                  >
                    {config.label}
                  </span>
                </div>

                {/* Items */}
                <div className="space-y-4 p-6">
                  {rental.items.map((item, idx) => (
                    <div key={idx} className="flex gap-4">
                      <div className="size-20 shrink-0 overflow-hidden rounded-lg bg-sage/10">
                        <img
                          src={item.product?.image}
                          alt={item.product?.name}
                          className="size-full object-cover"
                        />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-ink">{item.product?.name}</h3>
                        <p className="mt-1 text-sm text-muted">
                          Quantity: {item.quantity} · Tenure: {item.tenureMonths} months
                        </p>
                        <p className="mt-1 text-sm font-medium text-primary">
                          ₹{item.monthlyRent.toLocaleString()}/month
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Details */}
                <div className="border-t border-line bg-sage/5 px-6 py-4">
                  <div className="grid gap-4 sm:grid-cols-3">
                    <div className="flex items-start gap-2">
                      <Calendar size={16} className="mt-0.5 text-muted" />
                      <div>
                        <p className="text-xs text-muted">Delivery Date</p>
                        <p className="text-sm font-medium text-ink">
                          {new Date(rental.deliveryDate).toLocaleDateString("en-IN")}
                        </p>
                      </div>
                    </div>
                    {rental.endDate && (
                      <div className="flex items-start gap-2">
                        <Clock size={16} className="mt-0.5 text-muted" />
                        <div>
                          <p className="text-xs text-muted">End Date</p>
                          <p className="text-sm font-medium text-ink">
                            {new Date(rental.endDate).toLocaleDateString("en-IN")}
                          </p>
                        </div>
                      </div>
                    )}
                    <div className="flex items-start gap-2">
                      <MapPin size={16} className="mt-0.5 text-muted" />
                      <div>
                        <p className="text-xs text-muted">Delivery Address</p>
                        <p className="text-sm font-medium text-ink">
                          {rental.deliveryAddress.line1}, {rental.deliveryAddress.city}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-line pt-4">
                    <div className="flex gap-6">
                      <div>
                        <p className="text-xs text-muted">Monthly Rent</p>
                        <p className="text-sm font-semibold text-ink">
                          ₹{rental.totalMonthlyRent.toLocaleString()}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-muted">Security Deposit</p>
                        <p className="text-sm font-semibold text-ink">
                          ₹{rental.totalDeposit.toLocaleString()}
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      {rental.status === "pending" && (
                        <button
                          onClick={() => setMessage("Cancel feature will be enabled soon")}
                          className="rounded-lg border-2 border-red-200 px-4 py-2 text-sm font-medium text-red-600 transition-colors hover:bg-red-50"
                        >
                          Cancel Order
                        </button>
                      )}
                      {["active", "extended"].includes(rental.status) && (
                        <button
                          onClick={() => setMessage("Extend feature will be enabled soon")}
                          className="rounded-lg border-2 border-line px-4 py-2 text-sm font-medium text-ink transition-all hover:border-primary hover:text-primary"
                        >
                          Extend Rental
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
