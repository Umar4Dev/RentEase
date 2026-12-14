import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import AdminPageHeader from "../../components/admin/AdminPageHeader";
import AdminStatusBadge from "../../components/admin/AdminStatusBadge";
import AdminTable from "../../components/admin/AdminTable";
import {
  addDeliverySchedule,
  deliveryScheduleStatuses,
  demoVendorName,
  getAdminVendors,
  getDeliverySchedules,
  updateDeliveryScheduleStatus,
} from "../../data/adminData";

const createEmptyForm = () => ({
  type: "Delivery",
  customer: "",
  product: "",
  city: "",
  address: "",
  scheduledAt: "",
  vendor: demoVendorName,
});

function formatScheduledTime(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
}

export default function DeliverySchedules({ role = "admin" }) {
  const isVendor = role === "vendor";
  const vendors = getAdminVendors();
  const [schedules, setSchedules] = useState(() =>
    getDeliverySchedules(isVendor ? demoVendorName : undefined)
  );
  const [scheduleForm, setScheduleForm] = useState(createEmptyForm);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const filteredSchedules = useMemo(() => {
    const query = search.trim().toLowerCase();
    return schedules.filter((schedule) => {
      const matchesSearch = !query ||
        [schedule.id, schedule.customer, schedule.product, schedule.city, schedule.address]
          .some((value) => value.toLowerCase().includes(query));
      return matchesSearch &&
        (!typeFilter || schedule.type === typeFilter) &&
        (!statusFilter || schedule.status === statusFilter);
    });
  }, [schedules, search, typeFilter, statusFilter]);

  const changeStatus = (scheduleId, status) => {
    updateDeliveryScheduleStatus(scheduleId, status);
    setSchedules(getDeliverySchedules(isVendor ? demoVendorName : undefined));
  };

  const addSchedule = (event) => {
    event.preventDefault();
    addDeliverySchedule({
      type: scheduleForm.type,
      customer: scheduleForm.customer.trim(),
      product: scheduleForm.product.trim(),
      city: scheduleForm.city.trim(),
      address: scheduleForm.address.trim(),
      scheduledFor: formatScheduledTime(scheduleForm.scheduledAt),
      vendor: isVendor ? demoVendorName : scheduleForm.vendor,
    });
    setSchedules(getDeliverySchedules(isVendor ? demoVendorName : undefined));
    setScheduleForm(createEmptyForm());
  };

  const columns = [
    { key: "id", header: "Schedule ID", width: "110px", cellClassName: "font-medium" },
    {
      key: "type",
      header: "Type",
      width: "100px",
      render: (schedule) => <AdminStatusBadge status={schedule.type} />,
    },
    { key: "customer", header: "Customer", width: "145px" },
    { key: "product", header: "Product", width: "185px" },
    {
      key: "location",
      header: "Location",
      width: "170px",
      render: (schedule) => (
        <div>
          <p>{schedule.city}</p>
          <p className="mt-0.5 text-[11px] text-[#6b6f65]">{schedule.address}</p>
        </div>
      ),
    },
    ...(!isVendor ? [{ key: "vendor", header: "Vendor", width: "140px" }] : []),
    {
      key: "scheduledFor",
      header: "Scheduled for",
      width: "180px",
      cellClassName: "text-[#6b6f65]",
      render: (schedule) => formatScheduledTime(schedule.scheduledFor),
    },
    {
      key: "status",
      header: "Status",
      width: "130px",
      render: (schedule) => <AdminStatusBadge status={schedule.status} />,
    },
    {
      key: "actions",
      header: "Update status",
      width: "155px",
      render: (schedule) => (
        <select
          value={schedule.status}
          onChange={(event) => changeStatus(schedule.id, event.target.value)}
          aria-label={`Update schedule ${schedule.id}`}
          className="h-8 rounded-md border border-[#e8e6e0] bg-white px-2 text-[11px] text-[#1f2328]"
        >
          {deliveryScheduleStatuses.map((status) => (
            <option key={status} value={status}>{status}</option>
          ))}
        </select>
      ),
    },
  ];

  const scheduledCount = schedules.filter((schedule) => schedule.status === "Scheduled").length;
  const inProgressCount = schedules.filter((schedule) => schedule.status === "In progress").length;
  const delayedCount = schedules.filter((schedule) => schedule.status === "Delayed").length;

  return (
    <div className="flex flex-col gap-5 p-6">
      <AdminPageHeader
        title="Delivery & pickup schedules"
        description={isVendor
          ? "Review and update your assigned deliveries and pickups."
          : "Coordinate delivery and pickup schedules across service areas."}
        count={`${schedules.length} schedules`}
      />

      <form onSubmit={addSchedule} className="rounded-xl border border-[#e8e6e0] bg-white p-4">
        <h2 className="mb-3 text-sm font-semibold text-[#1f2328]">
          Schedule a delivery or pickup
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <label className="text-[11px] font-medium text-[#55594f]">
            Type
            <select
              value={scheduleForm.type}
              onChange={(event) => setScheduleForm({ ...scheduleForm, type: event.target.value })}
              className="mt-1 h-9 w-full rounded-lg border border-[#e8e6e0] bg-white px-2 text-xs"
            >
              <option value="Delivery">Delivery</option>
              <option value="Pickup">Pickup</option>
            </select>
          </label>
          <label className="text-[11px] font-medium text-[#55594f]">
            Customer
            <input
              required
              value={scheduleForm.customer}
              onChange={(event) => setScheduleForm({ ...scheduleForm, customer: event.target.value })}
              className="mt-1 h-9 w-full rounded-lg border border-[#e8e6e0] px-2 text-xs"
              placeholder="Customer name"
            />
          </label>
          <label className="text-[11px] font-medium text-[#55594f]">
            Product
            <input
              required
              value={scheduleForm.product}
              onChange={(event) => setScheduleForm({ ...scheduleForm, product: event.target.value })}
              className="mt-1 h-9 w-full rounded-lg border border-[#e8e6e0] px-2 text-xs"
              placeholder="Product name"
            />
          </label>
          {!isVendor && (
            <label className="text-[11px] font-medium text-[#55594f]">
              Vendor
              <select
                value={scheduleForm.vendor}
                onChange={(event) => setScheduleForm({ ...scheduleForm, vendor: event.target.value })}
                className="mt-1 h-9 w-full rounded-lg border border-[#e8e6e0] bg-white px-2 text-xs"
              >
                {vendors.map((vendor) => <option key={vendor} value={vendor}>{vendor}</option>)}
              </select>
            </label>
          )}
          <label className="text-[11px] font-medium text-[#55594f]">
            City
            <input
              required
              value={scheduleForm.city}
              onChange={(event) => setScheduleForm({ ...scheduleForm, city: event.target.value })}
              className="mt-1 h-9 w-full rounded-lg border border-[#e8e6e0] px-2 text-xs"
              placeholder="Service city"
            />
          </label>
          <label className="text-[11px] font-medium text-[#55594f] sm:col-span-2">
            Address
            <input
              required
              value={scheduleForm.address}
              onChange={(event) => setScheduleForm({ ...scheduleForm, address: event.target.value })}
              className="mt-1 h-9 w-full rounded-lg border border-[#e8e6e0] px-2 text-xs"
              placeholder="Street address"
            />
          </label>
          <label className="text-[11px] font-medium text-[#55594f]">
            Date & time
            <input
              required
              type="datetime-local"
              value={scheduleForm.scheduledAt}
              onChange={(event) => setScheduleForm({ ...scheduleForm, scheduledAt: event.target.value })}
              className="mt-1 h-9 w-full rounded-lg border border-[#e8e6e0] px-2 text-xs"
            />
          </label>
        </div>
        <button type="submit" className="mt-3 rounded-lg bg-[#526b45] px-4 py-2 text-xs font-medium text-white hover:bg-[#465b3b]">
          Add schedule
        </button>
      </form>

      <section className="grid gap-3 sm:grid-cols-3">
        {[
          { label: "Scheduled", value: scheduledCount },
          { label: "In progress", value: inProgressCount },
          { label: "Delayed", value: delayedCount },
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
            placeholder="Search schedule, customer, product or location"
            className="h-9 w-full rounded-lg border border-[#e8e6e0] bg-[#f8f7f4] pl-9 pr-3 text-xs outline-none focus:ring-2 focus:ring-[#526b45]/20"
          />
        </label>
        <select
          value={typeFilter}
          onChange={(event) => setTypeFilter(event.target.value)}
          aria-label="Filter by delivery or pickup"
          className="h-9 rounded-lg border border-[#e8e6e0] bg-white px-3 text-xs"
        >
          <option value="">Deliveries & pickups</option>
          <option value="Delivery">Delivery</option>
          <option value="Pickup">Pickup</option>
        </select>
        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          aria-label="Filter schedules by status"
          className="h-9 rounded-lg border border-[#e8e6e0] bg-white px-3 text-xs"
        >
          <option value="">All statuses</option>
          {deliveryScheduleStatuses.map((status) => <option key={status} value={status}>{status}</option>)}
        </select>
      </div>

      <div className="overflow-hidden rounded-xl border border-[#e8e6e0] bg-white">
        <AdminTable
          columns={columns}
          data={filteredSchedules}
          getRowKey={(schedule) => schedule.id}
          emptyMessage="No delivery or pickup schedules match these filters."
        />
      </div>
    </div>
  );
}
