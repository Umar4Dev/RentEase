import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import AdminPageHeader from "../../../components/admin/AdminPageHeader";
import AdminStatusBadge from "../../../components/admin/AdminStatusBadge";
import AdminTable from "../../../components/admin/AdminTable";
import { getAdminRentals, rentalStatuses, updateAdminRentalStatus } from "../../../data/adminData";

export default function ManageRentals() {
  const [rentals, setRentals] = useState(getAdminRentals);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const filteredRentals = useMemo(() => {
    const query = search.trim().toLowerCase();
    return rentals.filter((rental) => {
      const matchesSearch = !query ||
        [rental.id, rental.customer, rental.product, rental.city]
          .some((value) => value.toLowerCase().includes(query));
      return matchesSearch && (!statusFilter || rental.status === statusFilter);
    });
  }, [rentals, search, statusFilter]);

  const changeStatus = (rentalId, status) => {
    setRentals(updateAdminRentalStatus(rentalId, status));
  };

  const columns = [
    { key: "id", header: "Rental ID", width: "105px", cellClassName: "font-medium" },
    { key: "customer", header: "Customer", width: "160px" },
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
      render: (rental) => <AdminStatusBadge status={rental.status} />,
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
          className="h-8 rounded-md border border-[#e8e6e0] bg-white px-2 text-[11px] text-[#1f2328]"
        >
          {rentalStatuses.map((status) => (
            <option key={status} value={status}>{status}</option>
          ))}
        </select>
      ),
    },
  ];

  const activeCount = rentals.filter((rental) => rental.status === "Active").length;
  const dueCount = rentals.filter((rental) => rental.status === "Due soon").length;
  const returnCount = rentals.filter((rental) => rental.status === "Return requested").length;

  return (
    <div className="flex flex-col gap-5 p-6">
      <AdminPageHeader
        title="Rentals"
        description="Monitor active rental periods, upcoming returns, and item status."
        count={`${rentals.length} total`}
      />

      <section className="grid gap-3 sm:grid-cols-3">
        {[
          { label: "Active rentals", value: activeCount },
          { label: "Due soon", value: dueCount },
          { label: "Return requested", value: returnCount },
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
        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          aria-label="Filter rentals by status"
          className="h-9 rounded-lg border border-[#e8e6e0] bg-white px-3 text-xs"
        >
          <option value="">All statuses</option>
          {rentalStatuses.map((status) => <option key={status} value={status}>{status}</option>)}
        </select>
      </div>

      <div className="overflow-hidden rounded-xl border border-[#e8e6e0] bg-white">
        <AdminTable
          columns={columns}
          data={filteredRentals}
          getRowKey={(rental) => rental.id}
          emptyMessage="No rentals match these filters."
        />
      </div>
    </div>
  );
}
