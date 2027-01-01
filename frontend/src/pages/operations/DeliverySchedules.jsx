import { useEffect, useMemo, useRef, useState } from "react";
import { Search } from "lucide-react";
import toast from "react-hot-toast";
import AdminPageHeader from "../../components/admin/AdminPageHeader";
import AdminStatusBadge from "../../components/admin/AdminStatusBadge";
import AdminTable from "../../components/admin/AdminTable";
import { rentalsApi } from "../../api/modules/rentals";

const formatDate = (date) =>
  date ? new Date(date).toLocaleDateString("en-IN", { dateStyle: "medium" }) : "—";

const startOfToday = () => new Date(new Date().setHours(0, 0, 0, 0));

// yyyy-mm-dd in local time, for the date input
const dateInput = (daysFromToday = 0) => {
  const date = new Date();
  date.setDate(date.getDate() + daysFromToday);
  return date.toLocaleDateString("en-CA");
};

// Pending rentals need delivery. Active and extended rentals need pickup.
function toJob(rental) {
  const isDelivery = rental.status === "pending";
  const due = isDelivery ? rental.deliveryDate : rental.pickupDate || rental.endDate;
  const address = rental.deliveryAddress || {};

  return {
    id: rental._id,
    orderNumber: `ORD-${rental._id.slice(-6).toUpperCase()}`,
    type: isDelivery ? "Delivery" : "Pickup",
    customer: rental.user?.name || rental.user?.email || "Customer",
    phone: rental.user?.phone || "",
    address: [address.line1, address.city, address.pincode].filter(Boolean).join(", "),
    product: rental.items
      .map((item) => `${item.product?.name || "Removed product"} × ${item.quantity}`)
      .join(", "),
    due,
    // A delivery can't be completed before its date
    tooEarly: isDelivery && Boolean(due) && due.slice(0, 10) > new Date().toLocaleDateString("en-CA"),
    overdue: Boolean(due) && new Date(due) < startOfToday(),
  };
}

const errorMessage = (error, fallback) =>
  error.response?.data?.message || fallback;

function JobModal({ job, mode, busy, error, onClose, onSave }) {
  const ref = useRef(null);
  const [date, setDate] = useState("");
  const isDelivery = job.type === "Delivery";
  const isDateChange = mode === "date";

  useEffect(() => {
    if (!ref.current.open) ref.current.showModal();
  }, []);

  const title = isDateChange
    ? `Change ${job.type.toLowerCase()} date`
    : isDelivery ? "Confirm delivery" : "Confirm pickup";

  const submit = () =>
    onSave(isDateChange
      ? { scheduleDate: date }
      : { status: isDelivery ? "active" : "returned" });

  return (
    <dialog
      ref={ref}
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onClose();
      }}
      aria-labelledby="job-modal-title"
      className="m-auto w-[min(26rem,calc(100%-2rem))] rounded-xl p-5 text-[#2d1a12] backdrop:bg-black/40"
    >
      <h2 id="job-modal-title" className="text-lg font-semibold">{title}</h2>

      <div className="mt-3 rounded-lg bg-[#fdf6ee] p-3 text-sm">
        <p className="font-medium">{job.orderNumber} · {job.customer}</p>
        <p>{job.product}</p>
        <p className="text-[#6b6f65]">{job.address}</p>
        {job.phone && <p className="text-[#6b6f65]">{job.phone}</p>}
        <p className="mt-2">Current date: {formatDate(job.due)}</p>
      </div>

      {isDateChange ? (
        <div className="mt-4">
          <div className="flex gap-2">
            {[["Tomorrow", 1], ["In 3 days", 3], ["In 1 week", 7]].map(([label, days]) => (
              <button
                key={label}
                type="button"
                onClick={() => setDate(dateInput(days))}
                className={`flex-1 rounded-lg border py-2 text-xs ${date === dateInput(days)
                  ? "border-[#d4825d] bg-[#d4825d] text-white"
                  : "border-[#e8e6e0]"}`}
              >
                {label}
              </button>
            ))}
          </div>
          <label className="mt-3 block text-sm">
            Or pick a date
            <input
              type="date"
              min={dateInput()}
              value={date}
              onChange={(event) => setDate(event.target.value)}
              className="mt-1 h-10 w-full rounded-lg border border-[#e8e6e0] px-3"
            />
          </label>
        </div>
      ) : (
        <p className="mt-4 text-sm">
          {isDelivery
            ? "Has the customer received the item? The rental will become active."
            : "Have you collected the item? The rental will be closed and stock updated."}
        </p>
      )}

      {error && <p role="alert" className="mt-3 text-sm text-[#b3261e]">{error}</p>}

      <div className="mt-5 flex justify-end gap-2 text-sm">
        <button
          type="button"
          disabled={busy}
          onClick={onClose}
          className="rounded-lg border border-[#e8e6e0] px-4 py-2"
        >
          Cancel
        </button>
        <button
          type="button"
          disabled={busy || (isDateChange && !date)}
          onClick={submit}
          className="rounded-lg bg-[#d4825d] px-4 py-2 font-medium text-white disabled:opacity-50"
        >
          {busy ? "Saving…" : isDateChange ? "Save date" : isDelivery ? "Yes, delivered" : "Yes, picked up"}
        </button>
      </div>
    </dialog>
  );
}

export default function DeliverySchedules() {
  const [jobs, setJobs] = useState([]);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [modal, setModal] = useState(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const loadJobs = async () => {
    const data = await rentalsApi.listAll();
    setJobs(
      data.rentals
        .filter((rental) => ["pending", "active", "extended"].includes(rental.status))
        .map(toJob),
    );
  };

  useEffect(() => {
    loadJobs()
      .catch((requestError) =>
        setError(errorMessage(requestError, "Unable to load schedules. Refresh to try again.")),
      )
      .finally(() => setIsLoading(false));
  }, []);

  const filteredJobs = useMemo(() => {
    const query = search.trim().toLowerCase();
    return jobs.filter((job) => {
      const matchesSearch = !query ||
        [job.orderNumber, job.customer, job.phone, job.product, job.address]
          .some((value) => value.toLowerCase().includes(query));
      return matchesSearch && (!typeFilter || job.type === typeFilter);
    });
  }, [jobs, search, typeFilter]);

  const openModal = (job, mode) => {
    setError("");
    setModal({ job, mode });
  };

  const save = async (payload) => {
    setError("");
    setIsSaving(true);
    try {
      await rentalsApi.updateStatus(modal.job.id, payload);
      
      // Determine success message
      const isDateChange = payload.scheduleDate;
      const isDelivery = modal.job.type === "Delivery";
      const successMsg = isDateChange 
        ? "Date updated successfully" 
        : isDelivery 
          ? "Marked as delivered" 
          : "Marked as picked up";
      
      toast.success(successMsg);
      setModal(null);
      await loadJobs();
    } catch (requestError) {
      const errorMsg = errorMessage(requestError, "Unable to update this schedule.");
      toast.error(errorMsg);
      setError(errorMsg);
    } finally {
      setIsSaving(false);
    }
  };

  const columns = [
    { key: "orderNumber", header: "Order ID", width: "115px", cellClassName: "font-medium" },
    {
      key: "type",
      header: "Type",
      width: "100px",
      render: (job) => <AdminStatusBadge status={job.type} />,
    },
    {
      key: "customer",
      header: "Customer",
      width: "240px",
      render: (job) => (
        <div>
          <p>{job.customer}</p>
          {job.phone && <p className="text-[11px] text-[#6b6f65]">{job.phone}</p>}
          <p className="text-[11px] text-[#6b6f65]">{job.address}</p>
        </div>
      ),
    },
    { key: "product", header: "Product", width: "180px" },
    { key: "vendor", header: "Vendor", width: "110px", render: () => "Not assigned" },
    {
      key: "due",
      header: "Date",
      width: "120px",
      render: (job) => (
        <div>
          <p>{formatDate(job.due)}</p>
          {job.overdue && <p className="text-[11px] font-medium text-[#b3261e]">Overdue</p>}
        </div>
      ),
    },
    {
      key: "actions",
      header: "Action",
      width: "270px",
      render: (job) => (
        <div className="flex items-center gap-2 text-[11px]">
          <button
            type="button"
            disabled={job.tooEarly}
            title={job.tooEarly ? `Available on ${formatDate(job.due)}` : undefined}
            onClick={() => openModal(job, "complete")}
            className="rounded-md bg-[#d4825d] px-3 py-1.5 font-medium text-white disabled:cursor-not-allowed disabled:opacity-40"
          >
            {job.type === "Delivery" ? "Mark delivered" : "Mark picked up"}
          </button>
          <button
            type="button"
            onClick={() => openModal(job, "date")}
            className="rounded-md border border-[#e8e6e0] px-3 py-1.5"
          >
            Change date
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-5 p-6">
      <AdminPageHeader
        title="Delivery & pickup"
        description="Deliver new orders and pick up rented items."
        count={`${jobs.length} to do`}
      />

      {error && !modal && (
        <p role="alert" className="rounded-lg border border-[#f1c7c2] bg-[#fff4f2] px-4 py-3 text-sm text-[#8b2822]">
          {error}
        </p>
      )}

      <section className="grid gap-3 sm:grid-cols-3">
        {[
          { label: "Deliveries", value: jobs.filter((job) => job.type === "Delivery").length },
          { label: "Pickups", value: jobs.filter((job) => job.type === "Pickup").length },
          { label: "Overdue", value: jobs.filter((job) => job.overdue).length },
        ].map((item) => (
          <article key={item.label} className="rounded-xl border border-[#e8e6e0] bg-white p-4">
            <p className="text-xs text-[#6b6f65]">{item.label}</p>
            <p className="mt-1 text-xl font-semibold text-[#1f2328]">{item.value}</p>
          </article>
        ))}
      </section>

      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[#e8e6e0] bg-white p-3">
        {[
          { label: "All", value: "" },
          { label: "Deliveries", value: "Delivery" },
          { label: "Pickups", value: "Pickup" },
        ].map((tab) => (
          <button
            key={tab.label}
            type="button"
            aria-pressed={typeFilter === tab.value}
            onClick={() => setTypeFilter(tab.value)}
            className={`h-9 rounded-lg border px-4 text-xs ${typeFilter === tab.value
                ? "border-[#d4825d] bg-[#d4825d] text-white"
                : "border-[#e8e6e0] bg-white"
              }`}
          >
            {tab.label}
          </button>
        ))}
        <label className="relative min-w-56 flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#77776d]" />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search order, customer, phone or address"
            className="h-9 w-full rounded-lg border border-[#e8e6e0] pl-9 pr-3 text-xs outline-none focus:ring-2 focus:ring-[#d4825d]/30"
          />
        </label>
      </div>

      <div className="overflow-x-auto rounded-xl border border-[#e8e6e0] bg-white">
        <AdminTable
          columns={columns}
          data={isLoading ? [] : filteredJobs}
          getRowKey={(job) => job.id}
          emptyMessage={isLoading ? "Loading schedules…" : "Nothing to deliver or pick up."}
        />
      </div>

      {modal && (
        <JobModal
          job={modal.job}
          mode={modal.mode}
          busy={isSaving}
          error={error}
          onClose={() => {
            setModal(null);
            setError("");
          }}
          onSave={save}
        />
      )}
    </div>
  );
}