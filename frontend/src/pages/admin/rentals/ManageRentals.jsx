import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import AdminPageHeader from "../../../components/admin/AdminPageHeader";
import AdminStatusBadge from "../../../components/admin/AdminStatusBadge";
import AdminTable from "../../../components/admin/AdminTable";
import { rentalsApi } from "../../../api/modules/rentals";

const formatDate = (date) =>
  date ? new Date(date).toLocaleDateString("en-IN") : "—";

function mapRental(rental) {
  return {
    ...rental,
    id: rental._id,
    customer: rental.user?.name || rental.user?.email || "Customer",
    customerEmail: rental.user?.email || "",
    product:
      rental.items.map((item) => item.product?.name || "Rental item").join(", "),
    city: rental.deliveryAddress?.city || "—",
    started: formatDate(rental.startDate),
    due: formatDate(rental.endDate),
    monthlyRent: rental.totalMonthlyRent,
    status: rental.status,
  };
}

function availableStatuses(status) {
  if (status === "pending") return ["pending", "active", "cancelled"];
  if (["active", "extended"].includes(status)) return [status, "returned"];
  return [status];
}

const statusLabel = (status) =>
  status.replace(/(^|-)(\w)/g, (_, separator, letter) =>
    `${separator ? " " : ""}${letter.toUpperCase()}`,
  );

export default function ManageRentals() {
  const [rentals, setRentals] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [savingRentalId, setSavingRentalId] = useState("");

  const loadRentals = async () => {
    const data = await rentalsApi.listAll();
    setRentals(data.rentals.map(mapRental));
  };

  useEffect(() => {
    let active = true;
    rentalsApi
      .listAll()
      .then((data) => {
        if (active) setRentals(data.rentals.map(mapRental));
      })
      .catch((requestError) => {
        if (active) {
          setError(
            requestError.response?.data?.message ||
              "Unable to load rentals. Please try again.",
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

  const filteredRentals = useMemo(() => {
    const query = search.trim().toLowerCase();
    return rentals.filter((rental) => {
      const matchesSearch = !query ||
        [rental.id, rental.customer, rental.customerEmail, rental.product, rental.city]
          .some((value) => value.toLowerCase().includes(query));
      return matchesSearch && (!statusFilter || rental.status === statusFilter);
    });
  }, [rentals, search, statusFilter]);

  const changeStatus = async (rentalId, status) => {
    setError("");
    setSavingRentalId(rentalId);
    try {
      await rentalsApi.updateStatus(rentalId, { status });
      await loadRentals();
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
        "Unable to update this rental.",
      );
    } finally {
      setSavingRentalId("");
    }
  };

  const columns = [
    { key: "id", header: "Rental ID", width: "105px", cellClassName: "font-medium" },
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
    { key: "product", header: "Product", width: "190px" },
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
      width: "140px",
      render: (rental) => <AdminStatusBadge status={statusLabel(rental.status)} />,
    },
    {
      key: "actions",
      header: "Update status",
      width: "170px",
      render: (rental) => (
        <select
          value={rental.status}
          onChange={(event) => changeStatus(rental.id, event.target.value)}
          aria-label={`Update status for rental ${rental.id}`}
          disabled={savingRentalId === rental.id}
          className="h-8 rounded-md border border-[#e8e6e0] bg-white px-2 text-[11px] text-[#1f2328]"
        >
          {availableStatuses(rental.status).map((status) => (
            <option key={status} value={status}>{status}</option>
          ))}
        </select>
      ),
    },
  ];

  const activeCount = rentals.filter((rental) =>
    ["active", "extended"].includes(rental.status),
  ).length;
  const pendingCount = rentals.filter((rental) => rental.status === "pending").length;
  const returnedCount = rentals.filter((rental) => rental.status === "returned").length;

  return (
    <div className="flex flex-col gap-5 p-6">
      <AdminPageHeader
        title="Rentals"
        description="Monitor active rental periods, upcoming returns, and item status."
        count={`${rentals.length} total`}
      />

      {error && (
        <p role="alert" className="rounded-lg border border-[#f1c7c2] bg-[#fff4f2] px-4 py-3 text-sm text-[#8b2822]">
          {error}
        </p>
      )}

      <section className="grid gap-3 sm:grid-cols-3">
        {[
          { label: "Active rentals", value: activeCount },
          { label: "Pending", value: pendingCount },
          { label: "Returned", value: returnedCount },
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
            placeholder="Search rental, customer or product"
            className="h-9 w-full rounded-lg border border-[#e8e6e0] bg-[#f8f7f4] pl-9 pr-3 text-xs outline-none focus:ring-2 focus:ring-[#526b45]/20"
          />
        </label>
        <label className="flex items-center gap-2 text-xs text-[#6b6f65]">
          <span>Filter by status</span>
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            aria-label="Filter rentals by status"
            className="h-9 rounded-lg border border-[#e8e6e0] bg-white px-3 text-xs text-[#1f2328]"
          >
            <option value="">All rentals</option>
            {["pending", "active", "extended", "returned", "cancelled"].map((status) => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>
        </label>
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
