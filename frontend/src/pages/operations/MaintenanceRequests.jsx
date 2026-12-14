import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import AdminPageHeader from "../../components/admin/AdminPageHeader";
import AdminStatusBadge from "../../components/admin/AdminStatusBadge";
import AdminTable from "../../components/admin/AdminTable";
import {
  demoVendorName,
  getMaintenanceRequests,
  maintenanceStatuses,
  updateMaintenanceRequestStatus,
} from "../../data/adminData";

function PriorityBadge({ priority }) {
  const styles = {
    High: "bg-[#fde8e6] text-[#8b2822]",
    Medium: "bg-[#fff1d6] text-[#76510b]",
    Low: "bg-[#e6edf7] text-[#355477]",
  };
  return (
    <span className={`rounded-full px-2 py-1 text-[11px] font-medium ${styles[priority]}`}>
      {priority}
    </span>
  );
}

export default function MaintenanceRequests({ role = "admin" }) {
  const isVendor = role === "vendor";
  const [requests, setRequests] = useState(() =>
    getMaintenanceRequests(isVendor ? demoVendorName : undefined)
  );
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const filteredRequests = useMemo(() => {
    const query = search.trim().toLowerCase();
    return requests.filter((request) => {
      const matchesSearch = !query ||
        [request.id, request.product, request.customer, request.city, request.issue]
          .some((value) => value.toLowerCase().includes(query));
      return matchesSearch && (!statusFilter || request.status === statusFilter);
    });
  }, [requests, search, statusFilter]);

  const changeStatus = (requestId, status) => {
    updateMaintenanceRequestStatus(requestId, status);
    setRequests(getMaintenanceRequests(isVendor ? demoVendorName : undefined));
  };

  const columns = [
    { key: "id", header: "Request ID", width: "105px", cellClassName: "font-medium" },
    {
      key: "product",
      header: "Product & issue",
      width: "290px",
      render: (request) => (
        <div className="whitespace-normal">
          <p className="font-medium">{request.product}</p>
          <p className="mt-0.5 max-w-64 text-[11px] text-[#6b6f65]">{request.issue}</p>
        </div>
      ),
    },
    { key: "customer", header: "Customer", width: "145px" },
    { key: "city", header: "City", width: "110px", cellClassName: "text-[#6b6f65]" },
    { key: "reported", header: "Reported", width: "120px", cellClassName: "text-[#6b6f65]" },
    {
      key: "priority",
      header: "Priority",
      width: "100px",
      render: (request) => <PriorityBadge priority={request.priority} />,
    },
    ...(!isVendor ? [{ key: "vendor", header: "Vendor", width: "140px" }] : []),
    {
      key: "status",
      header: "Status",
      width: "120px",
      render: (request) => <AdminStatusBadge status={request.status} />,
    },
    {
      key: "actions",
      header: "Update status",
      width: "150px",
      render: (request) => (
        <select
          value={request.status}
          onChange={(event) => changeStatus(request.id, event.target.value)}
          aria-label={`Update maintenance request ${request.id}`}
          className="h-8 rounded-md border border-[#e8e6e0] bg-white px-2 text-[11px] text-[#1f2328]"
        >
          {maintenanceStatuses.map((status) => (
            <option key={status} value={status}>{status}</option>
          ))}
        </select>
      ),
    },
  ];

  const openCount = requests.filter((request) => request.status === "Open").length;
  const inProgressCount = requests.filter((request) => request.status === "In progress").length;
  const highPriorityCount = requests.filter((request) => request.priority === "High" && request.status !== "Resolved").length;

  return (
    <div className="flex flex-col gap-5 p-6">
      <AdminPageHeader
        title="Maintenance requests"
        description={isVendor
          ? "Review and update maintenance requests for your products."
          : "Monitor reported product issues and maintenance progress."}
        count={`${requests.length} requests`}
      />

      <section className="grid gap-3 sm:grid-cols-3">
        {[
          { label: "Open", value: openCount },
          { label: "In progress", value: inProgressCount },
          { label: "High priority", value: highPriorityCount },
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
            placeholder="Search request, product, customer or issue"
            className="h-9 w-full rounded-lg border border-[#e8e6e0] bg-[#f8f7f4] pl-9 pr-3 text-xs outline-none focus:ring-2 focus:ring-[#526b45]/20"
          />
        </label>
        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          aria-label="Filter maintenance requests by status"
          className="h-9 rounded-lg border border-[#e8e6e0] bg-white px-3 text-xs"
        >
          <option value="">All statuses</option>
          {maintenanceStatuses.map((status) => <option key={status} value={status}>{status}</option>)}
        </select>
      </div>

      <div className="overflow-hidden rounded-xl border border-[#e8e6e0] bg-white">
        <AdminTable
          columns={columns}
          data={filteredRequests}
          getRowKey={(request) => request.id}
          emptyMessage="No maintenance requests match these filters."
        />
      </div>
    </div>
  );
}
