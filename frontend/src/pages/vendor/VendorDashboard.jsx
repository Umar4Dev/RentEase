import { Link } from "react-router-dom";
import AdminPageHeader from "../../components/admin/AdminPageHeader";
import AdminStatusBadge from "../../components/admin/AdminStatusBadge";
import AdminTable from "../../components/admin/AdminTable";
import {
  demoVendorName,
  getDeliverySchedules,
  getMaintenanceRequests,
  getVendorProducts,
} from "../../data/adminData";

export default function VendorDashboard() {
  const products = getVendorProducts(demoVendorName);
  const schedules = getDeliverySchedules(demoVendorName);
  const maintenance = getMaintenanceRequests(demoVendorName);
  const activeProducts = products.filter((product) => product.isActive).length;
  const lowStock = products.filter((product) => product.stock > 0 && product.stock <= 3).length;
  const upcomingSchedules = schedules.filter((schedule) => schedule.status === "Scheduled").length;
  const openMaintenance = maintenance.filter((request) => request.status !== "Resolved").length;

  const scheduleColumns = [
    { key: "id", header: "Schedule", width: "100px" },
    { key: "type", header: "Type", width: "90px" },
    { key: "product", header: "Product", width: "180px" },
    { key: "scheduledFor", header: "Scheduled for", width: "170px" },
    {
      key: "status",
      header: "Status",
      width: "120px",
      render: (schedule) => <AdminStatusBadge status={schedule.status} />,
    },
  ];

  const maintenanceColumns = [
    { key: "id", header: "Request", width: "100px" },
    { key: "product", header: "Product", width: "180px" },
    { key: "issue", header: "Issue", width: "200px" },
    {
      key: "status",
      header: "Status",
      width: "120px",
      render: (request) => <AdminStatusBadge status={request.status} />,
    },
  ];

  return (
    <div className="flex flex-col gap-5 p-6">
      <AdminPageHeader
        title="Vendor overview"
        description="Review your inventory, deliveries, and service requests."
      />

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Active listings", value: activeProducts, to: "/vendor/products" },
          { label: "Low-stock products", value: lowStock, to: "/vendor/availability" },
          { label: "Upcoming schedules", value: upcomingSchedules, to: "/vendor/schedules" },
          { label: "Open maintenance", value: openMaintenance, to: "/vendor/maintenance" },
        ].map((metric) => (
          <Link
            key={metric.label}
            to={metric.to}
            className="rounded-xl border border-[#e8e6e0] bg-white p-4 transition-colors hover:border-[#526b45]/40"
          >
            <p className="text-xs text-[#6b6f65]">{metric.label}</p>
            <p className="mt-1 text-2xl font-semibold text-[#1f2328]">{metric.value}</p>
            <span className="mt-2 inline-block text-[11px] font-medium text-[#526b45]">View details</span>
          </Link>
        ))}
      </section>

      <section className="grid gap-5 xl:grid-cols-2">
        <article className="overflow-hidden rounded-xl border border-[#e8e6e0] bg-white">
          <div className="flex items-center justify-between border-b border-[#e8e6e0] px-4 py-3">
            <h2 className="text-sm font-semibold text-[#1f2328]">Delivery & pickup schedule</h2>
            <Link to="/vendor/schedules" className="text-xs font-medium text-[#526b45] hover:underline">
              View all
            </Link>
          </div>
          <AdminTable
            columns={scheduleColumns}
            data={schedules.slice(0, 4)}
            getRowKey={(schedule) => schedule.id}
            emptyMessage="No upcoming schedules."
          />
        </article>

        <article className="overflow-hidden rounded-xl border border-[#e8e6e0] bg-white">
          <div className="flex items-center justify-between border-b border-[#e8e6e0] px-4 py-3">
            <h2 className="text-sm font-semibold text-[#1f2328]">Maintenance requests</h2>
            <Link to="/vendor/maintenance" className="text-xs font-medium text-[#526b45] hover:underline">
              Manage
            </Link>
          </div>
          <AdminTable
            columns={maintenanceColumns}
            data={maintenance}
            getRowKey={(request) => request.id}
            emptyMessage="No maintenance requests."
          />
        </article>
      </section>

      <div className="flex flex-wrap gap-2">
        <Link to="/vendor/products/new" className="rounded-lg bg-[#526b45] px-4 py-2.5 text-xs font-medium text-white hover:bg-[#465b3b]">
          Add product
        </Link>
        <Link to="/vendor/returns" className="rounded-lg border border-[#e8e6e0] bg-white px-4 py-2.5 text-xs font-medium text-[#1f2328] hover:bg-[#f8f7f4]">
          View returns & damages
        </Link>
      </div>
    </div>
  );
}
