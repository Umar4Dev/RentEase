import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import AdminPageHeader from "../../../components/admin/AdminPageHeader";
import AdminStatusBadge from "../../../components/admin/AdminStatusBadge";
import AdminTable from "../../../components/admin/AdminTable";
import { rentalsApi } from "../../../api/modules/rentals";

const STATUSES = ["pending", "active", "extended", "returned", "cancelled"];

// Allowed changes, matching updateRentalStatus in the backend
const NEXT_STATUSES = {
  pending: ["active", "cancelled"],
  active: ["returned"],
  extended: ["returned"],
};

const statusLabel = (status) => status.charAt(0).toUpperCase() + status.slice(1);

const formatCurrency = (value) => `₹${(value || 0).toLocaleString("en-IN")}`;

const formatDate = (date) =>
  date ? new Date(date).toLocaleDateString("en-IN") : "—";

function mapOrder(rental) {
  return {
    id: rental._id,
    orderNumber: `ORD-${rental._id.slice(-6).toUpperCase()}`,
    customer: rental.user?.name || "Customer",
    email: rental.user?.email || "",
    product: rental.items
      .map((item) => `${item.product?.name || "Removed product"} × ${item.quantity}`)
      .join(", "),
    city: rental.deliveryAddress?.city || "—",
    placed: formatDate(rental.createdAt),
    delivery: formatDate(rental.deliveryDate),
    monthlyRent: rental.totalMonthlyRent,
    deposit: rental.totalDeposit,
    status: rental.status,
  };
}

const errorMessage = (error, fallback) =>
  error.response?.data?.message || fallback;

export default function ManageOrders() {
  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [savingId, setSavingId] = useState("");

  const loadOrders = async () => {
    const data = await rentalsApi.listAll();
    setOrders(data.rentals.map(mapOrder));
  };

  useEffect(() => {
    loadOrders()
      .catch((requestError) =>
        setError(errorMessage(requestError, "Unable to load orders. Refresh to try again.")),
      )
      .finally(() => setIsLoading(false));
  }, []);

  const filteredOrders = useMemo(() => {
    const query = search.trim().toLowerCase();
    return orders.filter((order) => {
      const matchesSearch = !query ||
        [order.orderNumber, order.customer, order.email, order.product, order.city]
          .some((value) => value.toLowerCase().includes(query));
      return matchesSearch && (!statusFilter || order.status === statusFilter);
    });
  }, [orders, search, statusFilter]);

  const changeStatus = async (order, status) => {
    if (!window.confirm(`Change ${order.orderNumber} to ${statusLabel(status)}?`)) return;
    setError("");
    setSavingId(order.id);
    try {
      await rentalsApi.updateStatus(order.id, { status });
      await loadOrders();
    } catch (requestError) {
      setError(errorMessage(requestError, "Unable to update this order."));
    } finally {
      setSavingId("");
    }
  };

  const columns = [
    { key: "orderNumber", header: "Order ID", width: "115px", cellClassName: "font-medium" },
    {
      key: "customer",
      header: "Customer",
      width: "200px",
      render: (order) => (
        <div>
          <p>{order.customer}</p>
          <p className="mt-0.5 text-[11px] text-[#6b6f65]">{order.email}</p>
        </div>
      ),
    },
    { key: "product", header: "Product", width: "205px" },
    { key: "city", header: "City", width: "110px", cellClassName: "text-[#6b6f65]" },
    { key: "placed", header: "Placed", width: "105px", cellClassName: "text-[#6b6f65]" },
    { key: "delivery", header: "Delivery date", width: "115px", cellClassName: "text-[#6b6f65]" },
    {
      key: "monthlyRent",
      header: "Monthly rent",
      width: "130px",
      render: (order) => (
        <div>
          <p>{formatCurrency(order.monthlyRent)}</p>
          <p className="mt-0.5 text-[11px] text-[#6b6f65]">
            Deposit {formatCurrency(order.deposit)}
          </p>
        </div>
      ),
    },
    {
      key: "status",
      header: "Status",
      width: "130px",
      render: (order) => <AdminStatusBadge status={statusLabel(order.status)} />,
    },
    {
      key: "actions",
      header: "Update status",
      width: "160px",
      render: (order) => {
        const options = NEXT_STATUSES[order.status];
        if (!options) return <span className="text-[11px] text-[#6b6f65]">No actions</span>;
        return (
          <select
            value=""
            onChange={(event) => changeStatus(order, event.target.value)}
            disabled={savingId === order.id}
            aria-label={`Update status for order ${order.orderNumber}`}
            className="h-8 rounded-md border border-[#e8e6e0] bg-white px-2 text-[11px] text-[#1f2328]"
          >
            <option value="" disabled>Change to…</option>
            {options.map((status) => (
              <option key={status} value={status}>{statusLabel(status)}</option>
            ))}
          </select>
        );
      },
    },
  ];

  const countBy = (...statuses) =>
    orders.filter((order) => statuses.includes(order.status)).length;

  return (
    <div className="flex flex-col gap-5 p-6">
      <AdminPageHeader
        title="Orders"
        description="Track order fulfillment and update order progress."
        count={`${orders.length} total`}
      />

      {error && (
        <p role="alert" className="rounded-lg border border-[#f1c7c2] bg-[#fff4f2] px-4 py-3 text-sm text-[#8b2822]">
          {error}
        </p>
      )}

      <section className="grid gap-3 sm:grid-cols-3">
        {[
          { label: "Pending confirmation", value: countBy("pending") },
          { label: "Active", value: countBy("active", "extended") },
          { label: "Completed", value: countBy("returned") },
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
          aria-label="Filter orders by status"
          className="h-9 rounded-lg border border-[#e8e6e0] bg-white px-3 text-xs"
        >
          <option value="">All statuses</option>
          {STATUSES.map((status) => (
            <option key={status} value={status}>{statusLabel(status)}</option>
          ))}
        </select>
      </div>

      <div className="overflow-hidden rounded-xl border border-[#e8e6e0] bg-white">
        <AdminTable
          columns={columns}
          data={isLoading ? [] : filteredOrders}
          getRowKey={(order) => order.id}
          emptyMessage={isLoading ? "Loading orders…" : "No orders match these filters."}
        />
      </div>
    </div>
  );
}