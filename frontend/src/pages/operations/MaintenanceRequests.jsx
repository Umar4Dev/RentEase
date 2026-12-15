import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import AdminPageHeader from "../../components/admin/AdminPageHeader";
import AdminStatusBadge from "../../components/admin/AdminStatusBadge";
import AdminTable from "../../components/admin/AdminTable";
import { maintenanceApi } from "../../api/modules/maintenance";

const statuses = ["open", "in-progress", "resolved"];
const formatStatus = (status) =>
  status.replace(/(^|-)(\w)/g, (_, separator, letter) =>
    `${separator ? " " : ""}${letter.toUpperCase()}`,
  );
const mapRequest = (request) => ({
  ...request,
  id: request._id,
  product: request.product?.name || "Rental item",
  customer: request.user?.name || "Customer",
  statusLabel: formatStatus(request.status),
  reported: new Date(request.createdAt).toLocaleDateString("en-IN"),
});

export default function MaintenanceRequests({ role = "admin" }) {
  const isVendor = role === "vendor";
  const [requests, setRequests] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [savingRequestId, setSavingRequestId] = useState("");

  const loadRequests = async () => {
    const data = await maintenanceApi.list();
    setRequests(data.requests.map(mapRequest));
  };

  useEffect(() => {
    let active = true;
    maintenanceApi
      .list()
      .then((data) => {
        if (active) setRequests(data.requests.map(mapRequest));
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

  const filteredRequests = useMemo(() => {
    const query = search.trim().toLowerCase();
    return requests.filter((request) => {
      const matchesSearch = !query ||
        [request.id, request.product, request.customer, request.issue]
          .some((value) => value.toLowerCase().includes(query));
      return matchesSearch && (!statusFilter || request.status === statusFilter);
    });
  }, [requests, search, statusFilter]);

  const changeStatus = async (requestId, status) => {
    setError("");
    setSavingRequestId(requestId);
    try {
      await maintenanceApi.updateStatus(requestId, { status });
      await loadRequests();
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to update this maintenance request.",
      );
    } finally {
      setSavingRequestId("");
    }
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
    { key: "reported", header: "Reported", width: "120px", cellClassName: "text-[#6b6f65]" },
    {
      key: "status",
      header: "Status",
      width: "120px",
      render: (request) => <AdminStatusBadge status={request.statusLabel} />,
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
          disabled={savingRequestId === request.id || request.status === "resolved"}
          className="h-8 rounded-md border border-[#e8e6e0] bg-white px-2 text-[11px] text-[#1f2328]"
        >
          {statuses.map((status) => (
            <option key={status} value={status}>{formatStatus(status)}</option>
          ))}
        </select>
      ),
    },
  ];

  const openCount = requests.filter((request) => request.status === "open").length;
  const inProgressCount = requests.filter((request) => request.status === "in-progress").length;
  const resolvedCount = requests.filter((request) => request.status === "resolved").length;

  return (
    <div className="flex flex-col gap-5 p-6">
      <AdminPageHeader
        title="Maintenance requests"
        description={isVendor
          ? "Review and update maintenance requests for your products."
          : "Monitor reported product issues and maintenance progress."}
        count={`${requests.length} requests`}
      />

      {error && (
        <p role="alert" className="rounded-lg border border-[#f1c7c2] bg-[#fff4f2] px-4 py-3 text-sm text-[#8b2822]">
          {error}
        </p>
      )}

      <section className="grid gap-3 sm:grid-cols-3">
        {[
          { label: "Open", value: openCount },
          { label: "In progress", value: inProgressCount },
          { label: "Resolved", value: resolvedCount },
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
          {statuses.map((status) => <option key={status} value={status}>{formatStatus(status)}</option>)}
        </select>
      </div>

      <div className="overflow-hidden rounded-xl border border-[#e8e6e0] bg-white">
        <AdminTable
          columns={columns}
          data={isLoading ? [] : filteredRequests}
          getRowKey={(request) => request.id}
          emptyMessage={isLoading ? "Loading maintenance requests…" : "No requests match these filters."}
        />
      </div>
    </div>
  );
}
