import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import AdminPageHeader from "../../../components/admin/AdminPageHeader";
import AdminStatusBadge from "../../../components/admin/AdminStatusBadge";
import AdminTable from "../../../components/admin/AdminTable";
import { disputesApi } from "../../../api/modules/disputes";

const labels = { open: "Open", under_review: "Under review", resolved: "Resolved" };
const money = (value) => `₹${(value || 0).toLocaleString("en-IN")}`;
const errorMessage = (error, fallback) => error.response?.data?.message || fallback;

function toRow(dispute) {
  const rental = dispute.rental;
  return {
    id: dispute._id,
    number: `DSP-${dispute._id.slice(-6).toUpperCase()}`,
    order: rental ? `ORD-${rental._id.slice(-6).toUpperCase()}` : "—",
    customer: dispute.user?.name || dispute.user?.email || "Customer",
    phone: dispute.user?.phone || "",
    product: rental?.items.map((item) => item.product?.name || "Removed product").join(", ") || "—",
    reason: dispute.reason,
    note: dispute.adminNote || "",
    refunded: dispute.refundAmount || 0,
    deposit: rental?.totalDeposit,
    damage: rental?.damageCharges,
    raised: new Date(dispute.createdAt).toLocaleDateString("en-IN"),
    status: dispute.status,
  };
}

export default function ManageDisputes() {
  const [disputes, setDisputes] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [selected, setSelected] = useState(null);
  const [note, setNote] = useState("");
  const [refund, setRefund] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const load = async () => {
    const data = await disputesApi.listAll();
    setDisputes(data.disputes.map(toRow));
  };

  useEffect(() => {
    load()
      .catch((requestError) => setError(errorMessage(requestError, "Unable to load disputes.")))
      .finally(() => setIsLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return disputes.filter((item) => {
      const matchesSearch = !query ||
        [item.number, item.order, item.customer, item.product, item.reason]
          .some((value) => value.toLowerCase().includes(query));
      return matchesSearch && (!statusFilter || item.status === statusFilter);
    });
  }, [disputes, search, statusFilter]);

  const open = (item) => {
    setError("");
    setNote(item.note);
    setRefund("");
    setSelected(item);
  };

  const save = async (status) => {
    setError("");
    setIsSaving(true);
    try {
      await disputesApi.update(selected.id, {
        status,
        adminNote: note,
        refundAmount: status === "resolved" ? Number(refund || 0) : 0,
      });
      setSelected(null);
      await load();
    } catch (requestError) {
      setError(errorMessage(requestError, "Unable to update the dispute."));
    } finally {
      setIsSaving(false);
    }
  };

  const columns = [
    { key: "number", header: "Dispute ID", width: "115px", cellClassName: "font-medium" },
    { key: "order", header: "Order", width: "115px" },
    {
      key: "customer",
      header: "Customer",
      width: "150px",
      render: (item) => (
        <div>
          <p>{item.customer}</p>
          <p className="text-[11px] text-[#6b6f65]">{item.phone}</p>
        </div>
      ),
    },
    { key: "product", header: "Product", width: "180px" },
    {
      key: "reason",
      header: "Issue reported",
      width: "240px",
      render: (item) => <span className="block min-w-48 whitespace-normal">{item.reason}</span>,
    },
    { key: "raised", header: "Raised", width: "100px" },
    {
      key: "status",
      header: "Status",
      width: "130px",
      render: (item) => <AdminStatusBadge status={labels[item.status]} />,
    },
    {
      key: "actions",
      header: "Action",
      width: "90px",
      render: (item) => (
        <button
          type="button"
          onClick={() => open(item)}
          className="rounded-md bg-[#d4825d] px-3 py-1.5 text-[11px] font-medium text-white"
        >
          View
        </button>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-5 p-6">
      <AdminPageHeader
        title="Disputes & damage claims"
        description="Review reported issues and resolve them."
        count={`${disputes.length} total`}
      />

      {error && !selected && (
        <p role="alert" className="rounded-lg border border-[#f1c7c2] bg-[#fff4f2] px-4 py-3 text-sm text-[#8b2822]">
          {error}
        </p>
      )}

      <section className="grid gap-3 sm:grid-cols-3">
        {Object.entries(labels).map(([value, label]) => (
          <article key={value} className="rounded-xl border border-[#e8e6e0] bg-white p-4">
            <p className="text-xs text-[#6b6f65]">{label}</p>
            <p className="mt-1 text-xl font-semibold text-[#1f2328]">
              {disputes.filter((item) => item.status === value).length}
            </p>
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
            placeholder="Search dispute, order, customer or issue"
            className="h-9 w-full rounded-lg border border-[#e8e6e0] pl-9 pr-3 text-xs outline-none focus:ring-2 focus:ring-[#d4825d]/30"
          />
        </label>
        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          aria-label="Filter disputes by status"
          className="h-9 rounded-lg border border-[#e8e6e0] bg-white px-3 text-xs"
        >
          <option value="">All statuses</option>
          {Object.entries(labels).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
      </div>

      <div className="overflow-x-auto rounded-xl border border-[#e8e6e0] bg-white">
        <AdminTable
          columns={columns}
          data={isLoading ? [] : filtered}
          getRowKey={(item) => item.id}
          emptyMessage={isLoading ? "Loading disputes…" : "No disputes to show."}
        />
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div role="dialog" aria-modal="true" aria-labelledby="dispute-title" className="max-h-full w-full max-w-md overflow-y-auto rounded-xl bg-white p-5 text-sm">
            <h2 id="dispute-title" className="text-lg font-semibold">{selected.number} · {selected.customer}</h2>
            <p className="mt-2">{selected.order} · {selected.product}</p>
            <p className="text-[#6b6f65]">Deposit {money(selected.deposit)} · Damage charge {money(selected.damage)}</p>
            <p className="mt-3 rounded-lg bg-[#fdf6ee] p-3">{selected.reason}</p>

            <label className="mt-3 block">
              Admin note (required to resolve)
              <textarea
                rows={3}
                maxLength={1000}
                value={note}
                disabled={selected.status === "resolved"}
                onChange={(event) => setNote(event.target.value)}
                className="mt-1 w-full rounded-lg border border-[#e8e6e0] p-2"
              />
            </label>
            {selected.status !== "resolved" && selected.damage > 0 && (
              <label className="mt-3 block">
                Money to give back (optional, up to {money(selected.damage)})
                <input
                  type="number"
                  min="0"
                  max={selected.damage}
                  value={refund}
                  onChange={(event) => setRefund(event.target.value)}
                  placeholder="Leave empty to send only a message"
                  className="mt-1 h-10 w-full rounded-lg border border-[#e8e6e0] px-3"
                />
              </label>
            )}
            {selected.refunded > 0 && (
              <p className="mt-2 font-medium">Money given back: {money(selected.refunded)}</p>
            )}
            {error && <p role="alert" className="mt-2 text-[#b3261e]">{error}</p>}

            <div className="mt-4 flex flex-wrap justify-end gap-2">
              <button type="button" disabled={isSaving} onClick={() => setSelected(null)} className="rounded-lg border border-[#e8e6e0] px-4 py-2">
                Close
              </button>
              {selected.status === "open" && (
                <button type="button" disabled={isSaving} onClick={() => save("under_review")} className="rounded-lg border border-[#d4825d] px-4 py-2">
                  Under review
                </button>
              )}
              {selected.status !== "resolved" && (
                <button type="button" disabled={isSaving || !note.trim()} onClick={() => save("resolved")} className="rounded-lg bg-[#d4825d] px-4 py-2 font-medium text-white disabled:opacity-50">
                  Resolve
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}