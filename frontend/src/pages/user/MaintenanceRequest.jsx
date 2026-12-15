import { useCallback, useEffect, useState } from "react";
import { Wrench, Clock, CheckCircle } from "lucide-react";
import { maintenanceApi } from "../../api/modules/maintenance";
import { rentalsApi } from "../../api/modules/rentals";

const statusConfig = {
  open: { bg: "bg-yellow-50", text: "text-yellow-700", border: "border-yellow-200", label: "Open", icon: Clock },
  "in-progress": { bg: "bg-blue-50", text: "text-blue-700", border: "border-blue-200", label: "In Progress", icon: Wrench },
  resolved: { bg: "bg-green-50", text: "text-green-700", border: "border-green-200", label: "Resolved", icon: CheckCircle },
};

const initialForm = { rental: "", product: "", issue: "" };

export default function MaintenanceRequest() {
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState(initialForm);
  const [rentals, setRentals] = useState([]);
  const [requests, setRequests] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const loadData = useCallback(async () => {
    const [rentalData, requestData] = await Promise.all([
      rentalsApi.listMine(),
      maintenanceApi.listMine(),
    ]);
    setRentals(rentalData.rentals);
    setRequests(requestData.requests);
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([rentalsApi.listMine(), maintenanceApi.listMine()])
      .then(([rentalData, requestData]) => {
        if (active) {
          setRentals(rentalData.rentals);
          setRequests(requestData.requests);
        }
      })
      .catch((requestError) => {
        if (active) {
          setError(
            requestError.response?.data?.message ||
              "Unable to load maintenance requests.",
          );
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const activeRentals = rentals.filter((rental) =>
    ["active", "extended"].includes(rental.status),
  );
  const selectedRental = activeRentals.find(
    (rental) => rental._id === formData.rental,
  );
  const rentalProducts =
    selectedRental?.items.filter((item) => item.product) ?? [];

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      await maintenanceApi.create({
        rental: formData.rental,
        product: formData.product,
        issue: formData.issue,
      });
      setFormData(initialForm);
      setShowForm(false);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to submit the maintenance request.",
      );
      setIsSubmitting(false);
      return;
    }

    try {
      await loadData();
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Request submitted, but unable to refresh the request list.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-ink">Maintenance Requests</h1>
          <p className="mt-2 text-muted">Report issues with your rented items</p>
        </div>
        <button
          onClick={() => setShowForm((open) => !open)}
          disabled={activeRentals.length === 0}
          className="flex items-center gap-2 rounded-lg bg-primary px-6 py-3 font-semibold text-white transition-all hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Wrench size={18} />
          {showForm ? "Cancel" : "New Request"}
        </button>
      </div>

      {!isLoading && activeRentals.length === 0 && (
        <p className="mb-6 text-sm text-muted">
          You can submit a maintenance request once you have an active rental.
        </p>
      )}

      {error && (
        <p role="alert" className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </p>
      )}

      {showForm && (
        <div className="mb-8 rounded-xl border border-line bg-white p-6">
          <h2 className="mb-4 text-lg font-semibold text-ink">Submit Maintenance Request</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <label className="block text-sm font-medium text-ink">
              Select rental
              <select
                required
                value={formData.rental}
                onChange={(event) => {
                  const rental = activeRentals.find(
                    (item) => item._id === event.target.value,
                  );
                  const firstProduct = rental?.items.find((item) => item.product);
                  setFormData({
                    ...formData,
                    rental: event.target.value,
                    product: firstProduct?.product?._id ?? "",
                  });
                }}
                className="mt-2 w-full rounded-lg border border-line px-4 py-3 text-sm text-ink"
              >
                <option value="">Choose an active rental</option>
                {activeRentals.map((rental) => (
                  <option key={rental._id} value={rental._id}>
                    Rental #{rental._id}
                  </option>
                ))}
              </select>
            </label>

            {rentalProducts.length > 1 && (
              <label className="block text-sm font-medium text-ink">
                Product
                <select
                  required
                  value={formData.product}
                  onChange={(event) =>
                    setFormData({ ...formData, product: event.target.value })
                  }
                  className="mt-2 w-full rounded-lg border border-line px-4 py-3 text-sm text-ink"
                >
                  {rentalProducts.map((item) => (
                    <option key={item.product._id} value={item.product._id}>
                      {item.product.name}
                    </option>
                  ))}
                </select>
              </label>
            )}

            {rentalProducts.length === 1 && (
              <p className="text-sm text-muted">
                Product: {rentalProducts[0].product.name}
              </p>
            )}

            <label className="block text-sm font-medium text-ink">
              Describe the issue
              <textarea
                required
                maxLength={1000}
                rows={4}
                value={formData.issue}
                onChange={(event) =>
                  setFormData({ ...formData, issue: event.target.value })
                }
                placeholder="Describe the issue with the selected item."
                className="mt-2 w-full rounded-lg border border-line px-4 py-3 text-sm text-ink"
              />
            </label>

            <button
              type="submit"
              disabled={isSubmitting || !formData.product}
              className="w-full rounded-lg bg-primary py-3 font-semibold text-white transition-all hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSubmitting ? "Submitting…" : "Submit Request"}
            </button>
          </form>
        </div>
      )}

      <div className="space-y-6">
        <h2 className="text-xl font-semibold text-ink">Your Requests</h2>
        {isLoading ? (
          <p role="status" className="text-sm text-muted">Loading requests…</p>
        ) : requests.length === 0 ? (
          <div className="rounded-xl border border-line bg-white p-12 text-center">
            <Wrench size={48} className="mx-auto mb-4 text-muted" />
            <p className="text-muted">No maintenance requests yet</p>
          </div>
        ) : (
          requests.map((request) => {
            const config = statusConfig[request.status] || statusConfig.open;
            const Icon = config.icon;
            return (
              <article key={request._id} className="overflow-hidden rounded-xl border border-line bg-white">
                <div className="flex items-center justify-between border-b border-line bg-sage/5 px-6 py-4">
                  <div>
                    <p className="font-semibold text-ink">{request.issue}</p>
                    <p className="text-sm text-muted">
                      {request.product?.name || "Rental item"} · Submitted{" "}
                      {new Date(request.createdAt).toLocaleDateString("en-IN")}
                    </p>
                  </div>
                  <span className={`flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${config.bg} ${config.text} ${config.border}`}>
                    <Icon size={14} />
                    {config.label}
                  </span>
                </div>
              </article>
            );
          })
        )}
      </div>
    </div>
  );
}
