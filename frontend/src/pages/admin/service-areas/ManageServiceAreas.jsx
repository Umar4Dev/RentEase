import { useMemo, useState } from "react";
import { MapPin, Power, Search, Trash2 } from "lucide-react";
import AdminPageHeader from "../../../components/admin/AdminPageHeader";
import AdminStatusBadge from "../../../components/admin/AdminStatusBadge";
import AdminTable from "../../../components/admin/AdminTable";
import {
  addAdminServiceArea,
  cities,
  deleteAdminServiceArea,
  getAdminServiceAreas,
  updateAdminServiceArea,
  updateAdminServiceAreaStatus,
} from "../../../data/adminData";

const emptyArea = { city: "", zone: "", radius: "", deliveryFee: "" };

export default function ManageServiceAreas() {
  const [areas, setAreas] = useState(getAdminServiceAreas);
  const [form, setForm] = useState(emptyArea);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [error, setError] = useState("");

  const filteredAreas = useMemo(() => {
    const query = search.trim().toLowerCase();
    return areas.filter((area) => {
      const matchesSearch = !query ||
        [area.city, area.zone, area.id].some((value) => value.toLowerCase().includes(query));
      return matchesSearch && (!statusFilter || area.status === statusFilter);
    });
  }, [areas, search, statusFilter]);

  const updateField = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const handleAddArea = (event) => {
    event.preventDefault();
    setError("");

    if (!form.city.trim() || !form.zone.trim() || !form.radius.trim()) {
      setError("Enter a city, zone, and service radius.");
      return;
    }

    const deliveryFee = Number(form.deliveryFee);
    if (!Number.isFinite(deliveryFee) || deliveryFee < 0) {
      setError("Enter a valid delivery fee.");
      return;
    }

    setAreas(addAdminServiceArea({
      city: form.city.trim(),
      zone: form.zone.trim(),
      radius: form.radius.trim(),
      deliveryFee,
    }));
    setForm(emptyArea);
  };

  const toggleStatus = (area) => {
    const nextStatus = area.status === "Active" ? "Inactive" : "Active";
    setAreas(updateAdminServiceAreaStatus(area.id, nextStatus));
  };

  const removeArea = (area) => {
    setAreas(deleteAdminServiceArea(area.id));
  };

  const columns = [
    { key: "id", header: "Area ID", width: "90px", cellClassName: "font-medium" },
    { key: "city", header: "City", width: "130px" },
    { key: "zone", header: "Delivery zone", width: "200px" },
    { key: "radius", header: "Service radius", width: "120px" },
    {
      key: "deliveryFee",
      header: "Delivery fee",
      width: "145px",
      render: (area) => (
        <label className="flex items-center gap-1 text-[11px] text-[#6b6f65]">
          ₹
          <input
            type="number"
            min="0"
            step="1"
            defaultValue={area.deliveryFee}
            aria-label={`Delivery fee for ${area.zone}`}
            onBlur={(event) => {
              const fee = Number(event.target.value);
              if (Number.isFinite(fee) && fee >= 0) {
                setAreas(updateAdminServiceArea(area.id, { deliveryFee: fee }));
              } else {
                event.target.value = String(area.deliveryFee);
              }
            }}
            className="h-7 w-20 rounded-md border border-[#e8e6e0] bg-white px-2 text-[11px] text-[#1f2328]"
          />
        </label>
      ),
    },
    { key: "monthlyOrders", header: "Orders / month", width: "120px" },
    {
      key: "status",
      header: "Status",
      width: "110px",
      render: (area) => <AdminStatusBadge status={area.status} />,
    },
    {
      key: "actions",
      header: "Availability",
      width: "110px",
      render: (area) => {
        const isActive = area.status === "Active";
        return (
          <div className="flex items-center justify-end gap-1">
            <button
              type="button"
              onClick={() => toggleStatus(area)}
              aria-label={`${isActive ? "Deactivate" : "Activate"} ${area.zone}`}
              title={`${isActive ? "Deactivate" : "Activate"} ${area.zone}`}
              className={`flex h-7 w-7 items-center justify-center rounded-md ${
                isActive
                  ? "text-[#526b45] hover:bg-[#e7eadf]"
                  : "text-[#77776d] hover:bg-[#f0efec]"
              }`}
            >
              <Power size={15} />
            </button>
            <button
              type="button"
              onClick={() => removeArea(area)}
              aria-label={`Remove ${area.zone}`}
              title={`Remove ${area.zone}`}
              className="flex h-7 w-7 items-center justify-center rounded-md text-[#ba1a1a] hover:bg-[#ffedea]"
            >
              <Trash2 size={14} />
            </button>
          </div>
        );
      },
    },
  ];

  const activeCount = areas.filter((area) => area.status === "Active").length;
  const activeCities = new Set(areas.filter((area) => area.status === "Active").map((area) => area.city)).size;
  const monthlyOrders = areas.reduce((total, area) => total + area.monthlyOrders, 0);

  return (
    <div className="flex flex-col gap-5 p-6">
      <AdminPageHeader
        title="Service areas"
        description="Configure delivery zones, service coverage, and area-specific fees."
        count={`${areas.length} zones`}
      />

      <section className="grid gap-3 sm:grid-cols-3">
        {[
          { label: "Active zones", value: activeCount },
          { label: "Cities served", value: activeCities },
          { label: "Orders this month", value: monthlyOrders },
        ].map((item) => (
          <article key={item.label} className="rounded-xl border border-[#e8e6e0] bg-white p-4">
            <p className="text-xs text-[#6b6f65]">{item.label}</p>
            <p className="mt-1 text-xl font-semibold text-[#1f2328]">{item.value.toLocaleString("en-IN")}</p>
          </article>
        ))}
      </section>

      <form onSubmit={handleAddArea} className="rounded-xl border border-[#e8e6e0] bg-white p-4">
        <div className="mb-3 flex items-center gap-2">
          <MapPin size={16} className="text-[#526b45]" />
          <h2 className="text-sm font-semibold text-[#1f2328]">Add a delivery zone</h2>
        </div>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-[1fr_1.3fr_0.8fr_0.8fr_auto]">
          <label className="sr-only" htmlFor="area-city">City</label>
          <input
            id="area-city"
            name="city"
            value={form.city}
            onChange={updateField}
            list="service-area-cities"
            placeholder="City"
            className="h-9 rounded-lg border border-[#e8e6e0] px-3 text-xs outline-none focus:ring-2 focus:ring-[#526b45]/20"
            required
          />
          <datalist id="service-area-cities">
            {cities.map((city) => <option key={city} value={city} />)}
          </datalist>
          <label className="sr-only" htmlFor="area-zone">Zone name</label>
          <input
            id="area-zone"
            name="zone"
            value={form.zone}
            onChange={updateField}
            placeholder="Zone name"
            className="h-9 rounded-lg border border-[#e8e6e0] px-3 text-xs outline-none focus:ring-2 focus:ring-[#526b45]/20"
            required
          />
          <label className="sr-only" htmlFor="area-radius">Service radius</label>
          <input
            id="area-radius"
            name="radius"
            value={form.radius}
            onChange={updateField}
            placeholder="Radius (e.g. 10 km)"
            className="h-9 rounded-lg border border-[#e8e6e0] px-3 text-xs outline-none focus:ring-2 focus:ring-[#526b45]/20"
            required
          />
          <label className="sr-only" htmlFor="area-fee">Delivery fee</label>
          <input
            id="area-fee"
            name="deliveryFee"
            type="number"
            min="0"
            step="1"
            value={form.deliveryFee}
            onChange={updateField}
            placeholder="Delivery fee (₹)"
            className="h-9 rounded-lg border border-[#e8e6e0] px-3 text-xs outline-none focus:ring-2 focus:ring-[#526b45]/20"
            required
          />
          <button
            type="submit"
            className="inline-flex h-9 items-center justify-center rounded-lg bg-[#526b45] px-4 text-xs font-medium text-white hover:bg-[#465b3b]"
          >
            Add zone
          </button>
        </div>
        {error && <p role="alert" className="mt-2 text-xs text-[#ba1a1a]">{error}</p>}
      </form>

      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[#e8e6e0] bg-white p-3">
        <label className="relative min-w-56 flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#77776d]" />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search city or zone"
            className="h-9 w-full rounded-lg border border-[#e8e6e0] bg-[#f8f7f4] pl-9 pr-3 text-xs outline-none focus:ring-2 focus:ring-[#526b45]/20"
          />
        </label>
        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          aria-label="Filter service areas by status"
          className="h-9 rounded-lg border border-[#e8e6e0] bg-white px-3 text-xs"
        >
          <option value="">All statuses</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
        </select>
      </div>

      <div className="overflow-hidden rounded-xl border border-[#e8e6e0] bg-white">
        <AdminTable
          columns={columns}
          data={filteredAreas}
          getRowKey={(area) => area.id}
          emptyMessage="No service areas match these filters."
        />
      </div>
    </div>
  );
}
