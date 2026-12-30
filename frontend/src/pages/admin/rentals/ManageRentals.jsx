import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import AdminPageHeader from "../../../components/admin/AdminPageHeader";
import AdminStatusBadge from "../../../components/admin/AdminStatusBadge";
import AdminTable from "../../../components/admin/AdminTable";
import { rentalsApi } from "../../../api/modules/rentals";

// Only rentals that have started. Pending and cancelled ones are on the Orders page.
const STATUSES = ["active", "extended", "returned"];

const formatDate = (date) =>
  date ? new Date(date).toLocaleDateString("en-IN") : "—";

const statusLabel = (status) => status.charAt(0).toUpperCase() + status.slice(1);

function mapRental(rental) {
  return {
    id: rental._id,
    orderNumber: `ORD-${rental._id.slice(-6).toUpperCase()}`,
    customer: rental.user?.name || rental.user?.email || "Customer",
    customerEmail: rental.user?.email || "",
    product: rental.items
      .map((item) => item.product?.name || "Removed product")
      .join(", "),
    city: rental.deliveryAddress?.city || "—",
    started: formatDate(rental.startDate),
    due: formatDate(rental.endDate),
    monthlyRent: rental.totalMonthlyRent || 0,
    status: rental.status,
  };
}

export default function ManageRentals() {
  const [rentals, setRentals] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    rentalsApi
      .listAll()
      .then((data) =>
        setRentals(
          data.rentals
            .filter((rental) => STATUSES.includes(rental.status))
            .map(mapRental),
        ),
      )
      .catch((requestError) =>
        setError(
          requestError.response?.data?.message ||
          "Unable to load rentals. Refresh to try again.",
        ),
      )
      .finally(() => setIsLoading(false));
  }, []);

  const filteredRentals = useMemo(() => {
    const query = search.trim().toLowerCase();
    return rentals.filter((rental) => {
      const matchesSearch = !query ||
        [rental.orderNumber, rental.customer, rental.customerEmail, rental.product, rental.city]
          .some((value) => value.toLowerCase().includes(query));
      return matchesSearch && (!statusFilter || rental.status === statusFilter);
    });
  }, [rentals, search, statusFilter]);

  const columns = [
    { key: "orderNumber", header: "Order ID", width: "115px", cellClassName: "font-medium" },
    {
      key: "customer",
      header: "Customer",
      width: "190px",
      render: (rental) => (
        <div>
          <p>{rental.customer}</p>
          {rental.customerEmail && (
            <p className="text-[11px] text-[#6b6f65]">{rental.customerEmail}</p>
          )}
        </div>
      ),
    },
    { key: "product", header: "Product", width: "220px" },
    { key: "city", header: "City", width: "115px", cellClassName: "text-[#6b6f65]" },
    { key: "started", header: "Start date", width: "115px", cellClassName: "text-[#6b6f65]" },
    { key: "due", header: "Return due", width: "115px", cellClassName: "text-[#6b6f65]" },
    {
      key: "monthlyRent",
      header: "Monthly rent",
      width: "120px",
      render: (rental) => `₹${rental.monthlyRent.toLocaleString("en-IN")}`,
    },
    {
      key: "status",
      header: "Status",
      width: "130px",
      render: (rental) => <AdminStatusBadge status={statusLabel(rental.status)} />,
    },
  ];

  const countBy = (status) =>
    rentals.filter((rental) => rental.status === status).length;

  return (
    <div className="flex flex-col gap-5 p-6">
      <AdminPageHeader
        title="Rentals"
        description="View current and returned rentals."
        count={`${rentals.length} total`}
      />

      {error && (
        <p role="alert" className="rounded-lg border border-[#f1c7c2] bg-[#fff4f2] px-4 py-3 text-sm text-[#8b2822]">
          {error}
        </p>
      )}

      <section className="grid gap-3 sm:grid-cols-3">
        {[
          { label: "Active", value: countBy("active") },
          { label: "Extended", value: countBy("extended") },
          { label: "Returned", value: countBy("returned") },
        ].map((item) => (
          <article key={item.label} className="rounded-xl border border-[#e8e6e0] bg-white p-4">
            <p className="text-xs text-[#6b6f65]">{item.label}</p>
            <p className="mt-1 text-xl font-semibold text-[#1f2328]">{item.value}</p>
          </article>
        ))}
      </section>

      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[#e8e6e0] bg-white p-3">
        <label className="relative min-w-56 flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#77776d]" />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search order, customer or product"
            className="h-9 w-full rounded-lg border border-line bg-sage pl-9 pr-3 text-xs outline-none focus:ring-2 focus:ring-primary/20"
          />
        </label>
        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          aria-label="Filter rentals by status"
          className="h-9 rounded-lg border border-[#e8e6e0] bg-white px-3 text-xs"
        >
          <option value="">All rentals</option>
          {STATUSES.map((status) => (
            <option key={status} value={status}>{statusLabel(status)}</option>
          ))}
        </select>
      </div>

      <div className="overflow-hidden rounded-xl border border-[#e8e6e0] bg-white">
        <AdminTable
          columns={columns}
          data={isLoading ? [] : filteredRentals}
          getRowKey={(rental) => rental.id}
          emptyMessage={isLoading ? "Loading rentals…" : "No rentals match these filters."}
        />
      </div>
    </div>
  );
}