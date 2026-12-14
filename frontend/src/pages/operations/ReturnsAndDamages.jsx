import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import AdminPageHeader from "../../components/admin/AdminPageHeader";
import AdminStatusBadge from "../../components/admin/AdminStatusBadge";
import AdminTable from "../../components/admin/AdminTable";
import {
  demoVendorName,
  getReturnRequests,
  returnStatuses,
  updateReturnRequestStatus,
} from "../../data/adminData";

export default function ReturnsAndDamages({ role = "admin" }) {
  const isVendor = role === "vendor";
  const [returns, setReturns] = useState(() =>
    getReturnRequests(isVendor ? demoVendorName : undefined)
  );
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const filteredReturns = useMemo(() => {
    const query = search.trim().toLowerCase();
    return returns.filter((request) => {
      const matchesSearch = !query ||
        [request.id, request.rentalId, request.customer, request.product, request.city, request.damage]
          .some((value) => value.toLowerCase().includes(query));
      return matchesSearch && (!statusFilter || request.status === statusFilter);
    });
  }, [returns, search, statusFilter]);

  const changeStatus = (requestId, status) => {
    updateReturnRequestStatus(requestId, status);
    setReturns(getReturnRequests(isVendor ? demoVendorName : undefined));
  };

  const columns = [
    { key: "id", header: "Return ID", width: "105px", cellClassName: "font-medium" },
    { key: "rentalId", header: "Rental", width: "100px" },
    { key: "customer", header: "Customer", width: "145px" },
    { key: "product", header: "Product", width: "175px" },
    { key: "city", header: "City", width: "105px" },
    { key: "pickupDate", header: "Pickup date", width: "120px", cellClassName: "text-[#6b6f65]" },
    {
      key: "condition",
      header: "Condition / damage",
      width: "220px",
      cellClassName: "whitespace-normal",
      render: (request) => (
        <div className="whitespace-normal">
          <p>{request.condition}</p>
          <p className="mt-0.5 text-[11px] text-[#6b6f65]">{request.damage}</p>
        </div>
      ),
    },
    ...(!isVendor ? [{ key: "vendor", header: "Vendor", width: "135px" }] : []),
    {
      key: "status",
      header: "Status",
      width: "145px",
      render: (request) => <AdminStatusBadge status={request.status} />,
    },
    {
      key: "actions",
      header: "Update status",
      width: "170px",
      render: (request) => (
        <select
          value={request.status}
          onChange={(event) => changeStatus(request.id, event.target.value)}
          aria-label={`Update return ${request.id}`}
          className="h-8 rounded-md border border-[#e8e6e0] bg-white px-2 text-[11px] text-[#1f2328]"
        >
          {returnStatuses.map((status) => (
            <option key={status} value={status}>{status}</option>
          ))}
        </select>
      ),
    },
  ];

  const pickupCount = returns.filter((request) => request.status === "Pickup scheduled").length;
  const inspectionCount = returns.filter((request) => request.status === "Under inspection").length;
  const damageCount = returns.filter((request) => request.status === "Damage reported").length;

  return (
    <div className="flex flex-col gap-5 p-6">
      <AdminPageHeader
        title="Returns & damages"
        description={isVendor
          ? "Prepare pickups and record the condition of returned products."
          : "Track return pickups, inspect item condition, and flag damage claims."}
        count={`${returns.length} returns`}
      />

      <section className="grid gap-3 sm:grid-cols-3">
        {[
          { label: "Pickups scheduled", value: pickupCount },
          { label: "Under inspection", value: inspectionCount },
          { label: "Damage reported", value: damageCount },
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
            placeholder="Search return, rental, customer or item"
            className="h-9 w-full rounded-lg border border-[#e8e6e0] bg-[#f8f7f4] pl-9 pr-3 text-xs outline-none focus:ring-2 focus:ring-[#526b45]/20"
          />
        </label>
        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          aria-label="Filter returns by status"
          className="h-9 rounded-lg border border-[#e8e6e0] bg-white px-3 text-xs"
        >
          <option value="">All statuses</option>
          {returnStatuses.map((status) => <option key={status} value={status}>{status}</option>)}
        </select>
      </div>

      <div className="overflow-hidden rounded-xl border border-[#e8e6e0] bg-white">
        <AdminTable
          columns={columns}
          data={filteredReturns}
          getRowKey={(request) => request.id}
          emptyMessage="No returns match these filters."
        />
      </div>
    </div>
  );
}
