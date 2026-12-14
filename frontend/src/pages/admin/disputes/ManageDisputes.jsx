import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import AdminPageHeader from "../../../components/admin/AdminPageHeader";
import AdminStatusBadge from "../../../components/admin/AdminStatusBadge";
import AdminTable from "../../../components/admin/AdminTable";
import { disputeStatuses, getAdminDisputes, updateAdminDisputeStatus } from "../../../data/adminData";

function formatCurrency(value) {
  return value ? `₹${value.toLocaleString("en-IN")}` : "—";
}

export default function ManageDisputes() {
  const [disputes, setDisputes] = useState(getAdminDisputes);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const filteredDisputes = useMemo(() => {
    const query = search.trim().toLowerCase();
    return disputes.filter((dispute) => {
      const matchesSearch = !query ||
        [dispute.id, dispute.customer, dispute.product, dispute.orderId, dispute.issue]
          .some((value) => value.toLowerCase().includes(query));
      return matchesSearch && (!statusFilter || dispute.status === statusFilter);
    });
  }, [disputes, search, statusFilter]);

  const changeStatus = (disputeId, status) => {
    setDisputes(updateAdminDisputeStatus(disputeId, status));
  };

  const columns = [
    { key: "id", header: "Claim ID", width: "100px", cellClassName: "font-medium" },
    { key: "customer", header: "Customer", width: "150px" },
    { key: "product", header: "Product", width: "175px" },
    { key: "orderId", header: "Order", width: "100px" },
    {
      key: "issue",
      header: "Issue reported",
      width: "280px",
      cellClassName: "whitespace-normal",
      render: (dispute) => <span className="block min-w-56 whitespace-normal">{dispute.issue}</span>,
    },
    {
      key: "claimAmount",
      header: "Claim amount",
      width: "120px",
      render: (dispute) => formatCurrency(dispute.claimAmount),
    },
    { key: "reported", header: "Reported", width: "120px", cellClassName: "text-[#6b6f65]" },
    {
      key: "status",
      header: "Status",
      width: "130px",
      render: (dispute) => <AdminStatusBadge status={dispute.status} />,
    },
    {
      key: "actions",
      header: "Resolution",
      width: "160px",
      render: (dispute) => (
        <select
          value={dispute.status}
          onChange={(event) => changeStatus(dispute.id, event.target.value)}
          aria-label={`Update resolution for claim ${dispute.id}`}
          className="h-8 rounded-md border border-[#e8e6e0] bg-white px-2 text-[11px] text-[#1f2328]"
        >
          {disputeStatuses.map((status) => (
            <option key={status} value={status}>{status}</option>
          ))}
        </select>
      ),
    },
  ];

  const openCount = disputes.filter((dispute) => dispute.status === "Open").length;
  const reviewCount = disputes.filter((dispute) => dispute.status === "Under review").length;
  const resolvedCount = disputes.filter((dispute) => ["Resolved", "Closed"].includes(dispute.status)).length;

  return (
    <div className="flex flex-col gap-5 p-6">
      <AdminPageHeader
        title="Disputes & damage claims"
        description="Review reported issues, assess claims, and update resolutions."
        count={`${disputes.length} total`}
      />

      <section className="grid gap-3 sm:grid-cols-3">
        {[
          { label: "Open claims", value: openCount },
          { label: "Under review", value: reviewCount },
          { label: "Resolved or closed", value: resolvedCount },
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
            placeholder="Search claim, customer, order or issue"
            className="h-9 w-full rounded-lg border border-[#e8e6e0] bg-[#f8f7f4] pl-9 pr-3 text-xs outline-none focus:ring-2 focus:ring-[#526b45]/20"
          />
        </label>
        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          aria-label="Filter disputes by status"
          className="h-9 rounded-lg border border-[#e8e6e0] bg-white px-3 text-xs"
        >
          <option value="">All statuses</option>
          {disputeStatuses.map((status) => <option key={status} value={status}>{status}</option>)}
        </select>
      </div>

      <div className="overflow-hidden rounded-xl border border-[#e8e6e0] bg-white">
        <AdminTable
          columns={columns}
          data={filteredDisputes}
          getRowKey={(dispute) => dispute.id}
          emptyMessage="No claims match these filters."
        />
      </div>
    </div>
  );
}
