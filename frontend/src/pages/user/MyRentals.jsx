import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Package, Calendar, MapPin, Clock, RefreshCw } from "lucide-react";
import toast from "react-hot-toast";
import { rentalsApi } from "../../api/modules/rentals";
import { useAuth } from "../../context/AuthContext";
import RentalDispute from "../../components/user/RentalDispute";

const statusConfig = {
  pending: { bg: "bg-yellow-50", text: "text-yellow-700", border: "border-yellow-200", label: "Pending" },
  active: { bg: "bg-green-50", text: "text-green-700", border: "border-green-200", label: "Active" },
  extended: { bg: "bg-blue-50", text: "text-blue-700", border: "border-blue-200", label: "Extended" },
  returned: { bg: "bg-gray-50", text: "text-gray-700", border: "border-gray-200", label: "Returned" },
  cancelled: { bg: "bg-red-50", text: "text-red-700", border: "border-red-200", label: "Cancelled" },
};

export default function MyRentals() {
  const { user } = useAuth();
  const [rentals, setRentals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [actionId, setActionId] = useState("");
  const [isRefreshing, setIsRefreshing] = useState(false);

  const loadRentals = async () => {
    const data = await rentalsApi.listMine();
    setRentals(data.rentals);
  };

  const refreshRentals = async () => {
    setMessage("");
    setIsRefreshing(true);
    try {
      await loadRentals();
    } catch (requestError) {
      setMessage(
        requestError.response?.data?.message ||
        "Unable to refresh your rentals. Please try again.",
      );
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    let active = true;
    rentalsApi
      .listMine()
      .then((data) => {
        if (active) setRentals(data.rentals);
      })
      .catch((requestError) => {
        if (active) {
          setMessage(
            requestError.response?.data?.message ||
            "Unable to load your rentals. Please try again.",
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const cancelRental = async (rentalId) => {
    setMessage("");
    setActionId(rentalId);
    try {
      await rentalsApi.cancel(rentalId);
      toast.success("Rental cancelled successfully");
      await loadRentals();
    } catch (requestError) {
      const errorMsg = requestError.response?.data?.message || "Unable to cancel this rental. Please try again.";
      toast.error(errorMsg);
      setMessage(errorMsg);
    } finally {
      setActionId("");
    }
  };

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
      <div className="mb-8 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-ink">My Rentals</h1>
          <p className="mt-2 text-muted">View and manage your active and past rental orders</p>
        </div>
        <button
          type="button"
          onClick={refreshRentals}
          disabled={isRefreshing}
          className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-line bg-white px-3 py-2 text-sm font-medium text-ink transition hover:border-primary disabled:cursor-wait disabled:opacity-60"
        >
          <RefreshCw size={15} className={isRefreshing ? "animate-spin" : ""} />
          {isRefreshing ? "Refreshing…" : "Refresh status"}
        </button>
      </div>

      {message && (
        <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {message}
        </div>
      )}

      {rentals.length === 0 ? (
        <div className="rounded-xl border border-line bg-white p-12 text-center">
          <Package size={48} className="mx-auto mb-4 text-muted" />
          <h2 className="mb-2 text-xl font-semibold text-ink">No rentals found for this account</h2>
          <p className="mb-2 text-muted">
            No rental orders were found for {user?.email || "this account"}.
          </p>
          <p className="mb-6 text-sm text-muted">
            Orders only appear under the customer account used at checkout.
            If Admin just updated a status, use Refresh status above.
          </p>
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
            const config = statusConfig[rental.status] || statusConfig.pending;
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
                          src={item.product?.images?.[0]}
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
                          ₹{item.monthlyRent.toLocaleString("en-IN")}/month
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
                          onClick={() => cancelRental(rental._id)}
                          disabled={actionId === rental._id}
                          className="rounded-lg border-2 border-red-200 px-4 py-2 text-sm font-medium text-red-600 transition-colors hover:bg-red-50"
                        >
                          {actionId === rental._id ? "Cancelling…" : "Cancel Order"}
                        </button>
                      )}
                      {["active", "extended"].includes(rental.status) && (
                        <Link
                          to={`/my-rentals/${rental._id}`}
                          className="rounded-lg border-2 border-line px-4 py-2 text-sm font-medium text-ink transition-all hover:border-primary hover:text-primary"
                        >
                          Extend Rental
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
                {["active", "extended", "returned"].includes(rental.status) && (
                  <RentalDispute rentalId={rental._id} />
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
