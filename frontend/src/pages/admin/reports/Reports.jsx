import { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Download } from "lucide-react";
import AdminPageHeader from "../../../components/admin/AdminPageHeader";
import AdminTable from "../../../components/admin/AdminTable";
import { adminMetrics, adminRentalsData, adminRevenueData } from "../../../data/adminData";

const reportRows = adminRentalsData.map((item, index) => ({
  month: item.month,
  rentals: item.rentals,
  revenue: adminRevenueData[index].revenue,
}));

export default function Reports() {
  const [range, setRange] = useState(6);
  const visibleRows = useMemo(() => reportRows.slice(-range), [range]);

  const downloadReport = () => {
    const csvRows = [
      ["Month", "Rentals", "Revenue (₹ Lakhs)"],
      ...visibleRows.map((row) => [row.month, row.rentals, row.revenue]),
    ];
    const csv = csvRows.map((row) => row.join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "rentease-monthly-report.csv";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const columns = [
    { key: "month", header: "Month", width: "150px", cellClassName: "font-medium" },
    { key: "rentals", header: "Active rentals", width: "180px", render: (row) => row.rentals.toLocaleString("en-IN") },
    { key: "revenue", header: "Revenue (₹ Lakhs)", width: "180px", render: (row) => row.revenue.toFixed(1) },
  ];

  return (
    <div className="flex flex-col gap-5 p-6">
      <AdminPageHeader
        title="Reports & analytics"
        description="Review rental and revenue trends, and export a monthly summary."
        count={`${visibleRows.length} months`}
      />

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {adminMetrics.map((metric) => (
          <article key={metric.label} className="rounded-xl border border-line bg-white p-4">
            <p className="text-xs text-muted">{metric.label}</p>
            <p className="mt-1 text-xl font-semibold text-ink">{metric.value}</p>
            <p className={`mt-1 text-xs ${metric.positive ? "text-primary" : "text-muted"}`}>
              {metric.note}
            </p>
          </article>
        ))}
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-white p-3">
        <label className="flex items-center gap-2 text-xs text-muted">
          Reporting period
          <select
            value={range}
            onChange={(event) => setRange(Number(event.target.value))}
            className="h-9 rounded-lg border border-line bg-white px-3 text-xs text-ink outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          >
            <option value={3}>Last 3 months</option>
            <option value={6}>Last 6 months</option>
          </select>
        </label>
        <button
          type="button"
          onClick={downloadReport}
          className="inline-flex h-9 items-center gap-2 rounded-lg bg-primary px-3 text-xs font-medium text-white hover:bg-primary-hover"
        >
          <Download size={15} />
          Export CSV
        </button>
      </div>

      <section className="grid gap-4 xl:grid-cols-2">
        <article className="rounded-xl border border-line bg-white p-4">
          <h2 className="mb-4 text-sm font-semibold text-ink">Active rentals</h2>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={visibleRows} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke="#E8E5DB" />
              <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: "#7A6555" }} />
              <YAxis hide />
              <Tooltip />
              <Line type="monotone" dataKey="rentals" stroke="#D4845C" strokeWidth={2} dot={{ r: 3, fill: "#D4845C" }} />
            </LineChart>
          </ResponsiveContainer>
        </article>

        <article className="rounded-xl border border-line bg-white p-4">
          <h2 className="mb-4 text-sm font-semibold text-ink">Monthly revenue (₹ Lakhs)</h2>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={visibleRows} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke="#E8E5DB" />
              <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: "#7A6555" }} />
              <YAxis hide />
              <Tooltip />
              <Bar dataKey="revenue" fill="#D4845C" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </article>
      </section>

      <div className="overflow-hidden rounded-xl border border-[#e8e6e0] bg-white">
        <AdminTable columns={columns} data={visibleRows} getRowKey={(row) => row.month} />
      </div>
    </div>
  );
}
