import { useEffect, useMemo, useRef, useState } from "react";
import { Search } from "lucide-react";
import AdminPageHeader from "../../components/admin/AdminPageHeader";
import AdminTable from "../../components/admin/AdminTable";
import { rentalsApi } from "../../api/modules/rentals";

const money = (value) => `₹${(value || 0).toLocaleString("en-IN")}`;

const formatDate = (date) =>
  date ? new Date(date).toLocaleDateString("en-IN", { dateStyle: "medium" }) : "—";

const errorMessage = (error, fallback) =>
  error.response?.data?.message || fallback;

function toReturn(rental) {
  return {
    id: rental._id,
    orderNumber: `ORD-${rental._id.slice(-6).toUpperCase()}`,
    customer: rental.user?.name || rental.user?.email || "Customer",
    product: rental.items
      .map((item) => `${item.product?.name || "Removed product"} × ${item.quantity}`)
      .join(", "),
    city: rental.deliveryAddress?.city || "—",
    pickupDate: rental.pickupDate,
    deposit: rental.totalDeposit || 0,
    damage: rental.damageCharges || 0,
    condition: rental.condition,
    note: rental.inspectionNote,
    pending: rental.inspectionStatus === "pending",
  };
}

function InspectModal({ item, busy, error, onClose, onSave }) {
  const ref = useRef(null);
  const [condition, setCondition] = useState("");
  const [charge, setCharge] = useState("");
  const [note, setNote] = useState("");

  useEffect(() => {
    if (!ref.current.open) ref.current.showModal();
  }, []);

  const damage = condition === "damaged" ? Number(charge || 0) : 0;
  const invalid =
    !condition ||
    (condition === "damaged" && (charge === "" || damage < 0 || damage > item.deposit));

  return (
    <dialog
      ref={ref}
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onClose();
      }}
      aria-labelledby="inspect-title"
      className="m-auto w-[min(26rem,calc(100%-2rem))] rounded-xl p-5 text-[#2d1a12] backdrop:bg-black/40"
    >
      <h2 id="inspect-title" className="text-lg font-semibold">Inspect item</h2>
      <div className="mt-3 rounded-lg bg-[#fdf6ee] p-3 text-sm">
        <p className="font-medium">{item.orderNumber} · {item.customer}</p>
        <p>{item.product}</p>
        <p className="text-[#6b6f65]">Deposit {money(item.deposit)}</p>
      </div>

      <p className="mt-4 text-sm">Condition</p>
      <div className="mt-1 flex gap-2">
        {[["good", "Good"], ["damaged", "Damaged"]].map(([value, label]) => (
          <button
            key={value}
            type="button"
            aria-pressed={condition === value}
            onClick={() => setCondition(value)}
            className={`flex-1 rounded-lg border py-2 text-sm ${condition === value
              ? "border-[#d4825d] bg-[#d4825d] text-white"
              : "border-[#e8e6e0]"}`}
          >
            {label}
          </button>
        ))}
      </div>

      {condition === "damaged" && (
        <label className="mt-3 block text-sm">
          Damage charge (₹, up to {item.deposit})
          <input
            type="number"
            min="0"
            max={item.deposit}
            value={charge}
            onChange={(event) => setCharge(event.target.value)}
            className="mt-1 h-10 w-full rounded-lg border border-[#e8e6e0] px-3"
          />
        </label>
      )}

      <label className="mt-3 block text-sm">
        Note (optional)
        <textarea
          rows={2}
          value={note}
          onChange={(event) => setNote(event.target.value)}
          className="mt-1 w-full rounded-lg border border-[#e8e6e0] p-2"
        />
      </label>

      {condition && (
        <p className="mt-3 text-sm font-medium">
          Refund to customer: {money(Math.max(item.deposit - damage, 0))}
        </p>
      )}
      {error && <p role="alert" className="mt-2 text-sm text-[#b3261e]">{error}</p>}

      <div className="mt-5 flex justify-end gap-2 text-sm">
        <button type="button" disabled={busy} onClick={onClose} className="rounded-lg border border-[#e8e6e0] px-4 py-2">
          Cancel
        </button>
        <button
          type="button"
          disabled={busy || invalid}
          onClick={() => onSave({ condition, damageCharges: damage, note })}
          className="rounded-lg bg-[#d4825d] px-4 py-2 font-medium text-white disabled:opacity-50"
        >
          {busy ? "Saving…" : "Save"}
        </button>
      </div>
    </dialog>
  );
}

export default function ReturnsAndDamages() {
  const [returns, setReturns] = useState([]);
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState("");
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const loadReturns = async () => {
    const data = await rentalsApi.listAll();
    setReturns(
      data.rentals
        .filter((rental) => rental.status === "returned" && rental.inspectionStatus)
        .map(toReturn),
    );
  };

  useEffect(() => {
    loadReturns()
      .catch((requestError) =>
        setError(errorMessage(requestError, "Unable to load returns. Refresh to try again.")),
      )
      .finally(() => setIsLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return returns.filter((item) => {
      const matchesSearch = !query ||
        [item.orderNumber, item.customer, item.product, item.city]
          .some((value) => value.toLowerCase().includes(query));
      return matchesSearch && (!tab || (tab === "pending") === item.pending);
    });
  }, [returns, search, tab]);

  const save = async (inspection) => {
    setError("");
    setIsSaving(true);
    try {
      await rentalsApi.updateStatus(selected.id, { inspection });
      setSelected(null);
      await loadReturns();
    } catch (requestError) {
      setError(errorMessage(requestError, "Unable to save the inspection."));
    } finally {
      setIsSaving(false);
    }
  };

  const columns = [
    { key: "orderNumber", header: "Order ID", width: "115px", cellClassName: "font-medium" },
    { key: "customer", header: "Customer", width: "145px" },
    { key: "product", header: "Product", width: "190px" },
    { key: "city", header: "City", width: "100px" },
    { key: "pickupDate", header: "Picked up", width: "110px", render: (item) => formatDate(item.pickupDate) },
    { key: "vendor", header: "Vendor", width: "110px", render: () => "Not assigned" },
    { key: "deposit", header: "Deposit", width: "90px", render: (item) => money(item.deposit) },
    {
      key: "result",
      header: "Result",
      width: "190px",
      render: (item) =>
        item.pending ? (
          "Waiting for inspection"
        ) : (
          <div>
            <p>{item.condition === "good" ? "Good" : `Damaged, charge ${money(item.damage)}`}</p>
            <p className="text-[11px] text-[#6b6f65]">Refund {money(item.deposit - item.damage)}</p>
            {item.note && <p className="text-[11px] text-[#6b6f65]">{item.note}</p>}
          </div>
        ),
    },
    {
      key: "actions",
      header: "Action",
      width: "100px",
      render: (item) =>
        item.pending ? (
          <button
            type="button"
            onClick={() => {
              setError("");
              setSelected(item);
            }}
            className="rounded-md bg-[#d4825d] px-3 py-1.5 text-[11px] font-medium text-white"
          >
            Inspect
          </button>
        ) : "—",
    },
  ];

  const done = returns.filter((item) => !item.pending);

  return (
    <div className="flex flex-col gap-5 p-6">
      <AdminPageHeader
        title="Returns & damages"
        description="Inspect picked-up items and record damage charges."
        count={`${returns.length} returns`}
      />

      {error && !selected && (
        <p role="alert" className="rounded-lg border border-[#f1c7c2] bg-[#fff4f2] px-4 py-3 text-sm text-[#8b2822]">
          {error}
        </p>
      )}

      <section className="grid gap-3 sm:grid-cols-3">
        {[
          { label: "To inspect", value: returns.length - done.length },
          { label: "With damage", value: done.filter((item) => item.condition === "damaged").length },
          { label: "Completed", value: done.length },
        ].map((card) => (
          <article key={card.label} className="rounded-xl border border-[#e8e6e0] bg-white p-4">
            <p className="text-xs text-[#6b6f65]">{card.label}</p>
            <p className="mt-1 text-xl font-semibold text-[#1f2328]">{card.value}</p>
          </article>
        ))}
      </section>

      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[#e8e6e0] bg-white p-3">
        {[["", "All"], ["pending", "To inspect"], ["done", "Completed"]].map(([value, label]) => (
          <button
            key={label}
            type="button"
            aria-pressed={tab === value}
            onClick={() => setTab(value)}
            className={`h-9 rounded-lg border px-4 text-xs ${tab === value
              ? "border-[#d4825d] bg-[#d4825d] text-white"
              : "border-[#e8e6e0] bg-white"}`}
          >
            {label}
          </button>
        ))}
        <label className="relative min-w-56 flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#77776d]" />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search order, customer or product"
            className="h-9 w-full rounded-lg border border-[#e8e6e0] pl-9 pr-3 text-xs outline-none focus:ring-2 focus:ring-[#d4825d]/30"
          />
        </label>
      </div>

      <div className="overflow-x-auto rounded-xl border border-[#e8e6e0] bg-white">
        <AdminTable
          columns={columns}
          data={isLoading ? [] : filtered}
          getRowKey={(item) => item.id}
          emptyMessage={isLoading ? "Loading returns…" : "No returns to show."}
        />
      </div>

      {selected && (
        <InspectModal
          item={selected}
          busy={isSaving}
          error={error}
          onClose={() => {
            setSelected(null);
            setError("");
          }}
          onSave={save}
        />
      )}
    </div>
  );
}