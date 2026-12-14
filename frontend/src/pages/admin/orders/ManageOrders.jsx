import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import AdminPageHeader from "../../../components/admin/AdminPageHeader";
import AdminStatusBadge from "../../../components/admin/AdminStatusBadge";
import AdminTable from "../../../components/admin/AdminTable";
import { getAdminOrders, orderStatuses, updateAdminOrderStatus } from "../../../data/adminData";

function formatCurrency(value) {
  return `₹${value.toLocaleString("en-IN")}`;
}

export default function ManageOrders() {
  const [orders, setOrders] = useState(getAdminOrders);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const filteredOrders = useMemo(() => {
    const query = search.trim().toLowerCase();
    return orders.filter((order) => {
      const matchesSearch = !query ||
        [order.id, order.customer, order.email, order.product, order.city]
          .some((value) => value.toLowerCase().includes(query));
      return matchesSearch && (!statusFilter || order.status === statusFilter);
    });
  }, [orders, search, statusFilter]);

  const changeStatus = (orderId, status) => {
    setOrders(updateAdminOrderStatus(orderId, status));
  };

  const columns = [
    { key: "id", header: "Order ID", width: "105px", cellClassName: "font-medium" },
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
    { key: "city", header: "City", width: "120px", cellClassName: "text-[#6b6f65]" },
    { key: "placed", header: "Placed", width: "120px", cellClassName: "text-[#6b6f65]" },
    {
      key: "amount",
      header: "Order value",
      width: "120px",
      render: (order) => formatCurrency(order.amount),
    },
    {
      key: "status",
      header: "Status",
      width: "150px",
      render: (order) => <AdminStatusBadge status={order.status} />,
    },
    {
      key: "actions",
      header: "Update status",
      width: "170px",
      render: (order) => (
        <select
          value={order.status}
          onChange={(event) => changeStatus(order.id, event.target.value)}
          aria-label={`Update status for order ${order.id}`}
          className="h-8 rounded-md border border-[#e8e6e0] bg-white px-2 text-[11px] text-[#1f2328]"
        >
          {orderStatuses.map((status) => (
            <option key={status} value={status}>{status}</option>
          ))}
        </select>
      ),
    },
  ];

  const pendingCount = orders.filter((order) => order.status === "Pending").length;
  const fulfillmentCount = orders.filter((order) => order.status === "Out for delivery").length;
  const completedCount = orders.filter((order) => order.status === "Completed").length;

  return (
    <div className="flex flex-col gap-5 p-6">
      <AdminPageHeader
        title="Orders"
        description="Track order fulfillment and update order progress."
        count={`${orders.length} total`}
      />

      <section className="grid gap-3 sm:grid-cols-3">
        {[
          { label: "Pending confirmation", value: pendingCount },
          { label: "Out for delivery", value: fulfillmentCount },
          { label: "Completed", value: completedCount },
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
            className="h-9 w-full rounded-lg border border-[#e8e6e0] bg-[#f8f7f4] pl-9 pr-3 text-xs outline-none focus:ring-2 focus:ring-[#526b45]/20"
          />
        </label>
        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          aria-label="Filter orders by status"
          className="h-9 rounded-lg border border-[#e8e6e0] bg-white px-3 text-xs"
        >
          <option value="">All statuses</option>
          {orderStatuses.map((status) => <option key={status} value={status}>{status}</option>)}
        </select>
      </div>

      <div className="overflow-hidden rounded-xl border border-[#e8e6e0] bg-white">
        <AdminTable
          columns={columns}
          data={filteredOrders}
          getRowKey={(order) => order.id}
          emptyMessage="No orders match these filters."
        />
      </div>
    </div>
  );
}
