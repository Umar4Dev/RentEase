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
          <article key={metric.label} className="rounded-xl border border-[#e8e6e0] bg-white p-4">
            <p className="text-xs text-[#6b6f65]">{metric.label}</p>
            <p className="mt-1 text-xl font-semibold text-[#1f2328]">{metric.value}</p>
            <p className={`mt-1 text-xs ${metric.positive ? "text-[#526b45]" : "text-[#6b6f65]"}`}>
              {metric.note}
            </p>
          </article>
        ))}
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#e8e6e0] bg-white p-3">
        <label className="flex items-center gap-2 text-xs text-[#5b5f64]">
          Reporting period
          <select
            value={range}
            onChange={(event) => setRange(Number(event.target.value))}
            className="h-9 rounded-lg border border-[#e8e6e0] bg-white px-3 text-xs text-[#1f2328]"
          >
            <option value={3}>Last 3 months</option>
            <option value={6}>Last 6 months</option>
          </select>
        </label>
        <button
          type="button"
          onClick={downloadReport}
          className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#526b45] px-3 text-xs font-medium text-white hover:bg-[#465b3b]"
        >
          <Download size={15} />
          Export CSV
        </button>
      </div>

      <section className="grid gap-4 xl:grid-cols-2">
        <article className="rounded-xl border border-[#e8e6e0] bg-white p-4">
          <h2 className="mb-4 text-sm font-semibold text-[#1f2328]">Active rentals</h2>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={visibleRows} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke="#e8e6e0" />
              <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fontSize: 11 }} />
              <YAxis hide />
              <Tooltip />
              <Line type="monotone" dataKey="rentals" stroke="#526b45" strokeWidth={2} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </article>

        <article className="rounded-xl border border-[#e8e6e0] bg-white p-4">
          <h2 className="mb-4 text-sm font-semibold text-[#1f2328]">Monthly revenue (₹ Lakhs)</h2>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={visibleRows} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke="#e8e6e0" />
              <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fontSize: 11 }} />
              <YAxis hide />
              <Tooltip />
              <Bar dataKey="revenue" fill="#b7a17c" radius={[4, 4, 0, 0]} />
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
