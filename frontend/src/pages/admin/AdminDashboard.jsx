import {
    LineChart,
    Line,
    BarChart,
    Bar,
    Cell,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
} from "recharts";
import AdminTable from "../../components/admin/AdminTable";
import {
    adminMaintenanceRequests as maintenanceRequests,
    adminMetrics as metrics,
    adminRecentOrders as recentOrders,
    adminRentalsData as rentalsData,
    adminRevenueData as revenueData,
} from "../../data/adminData";

const statusStyles = {
    Pending: "bg-[#e8e6e0]",
    Open: "bg-[#e8e6e0]",
    Active: "bg-[#dcebdd]",
    "In progress": "bg-[#dcebdd]",
};

const recentOrderColumns = [
    { key: "id", header: "Order ID", width: "110px", cellClassName: "font-medium" },
    { key: "customer", header: "Customer", width: "180px" },
    { key: "city", header: "City", width: "130px", cellClassName: "text-[#5b5f64]" },
    { key: "rent", header: "Monthly rent", width: "130px" },
    {
        key: "status",
        header: "Status",
        width: "120px",
        render: (order) => <StatusBadge status={order.status} />,
    },
];

function StatusBadge({ status }) {
    return (
        <span
            className={`inline-flex rounded-full px-2 py-[1.5px] text-[12px] font-medium tracking-[0.2px] text-[#1f2328] ${statusStyles[status]}`}
        >
            {status}
        </span>
    );
}

function ChartCard({ title, range, children }) {
    return (
        <div className="flex flex-col gap-4 rounded-xl border border-[#e8e6e0] bg-white p-6">
            <div className="flex items-center justify-between">
                <h2 className="text-[16px] font-semibold text-[#1f2328]">{title}</h2>
                <span className="text-[12px] text-[#5b5f64]">{range}</span>
            </div>
            {children}
        </div>
    );
}

export default function AdminDashboard() {
    return (
        <div className="flex flex-col gap-6 p-6">
            <h1 className="font-display text-2xl font-semibold text-[#1f2328]">Dashboard</h1>
            {/* Key metrics */}
            <section className="grid grid-cols-5 gap-4">
                {metrics.map((m) => (
                    <article
                        key={m.label}
                        className="flex flex-col gap-1 rounded-xl border border-[#e8e6e0] bg-white p-[17px]"
                    >
                        <p className="text-[12px] font-medium tracking-[0.2px] text-[#5b5f64]">{m.label}</p>
                        <p className="text-[18px] font-semibold leading-[26px] text-[#1f2328]">{m.value}</p>
                        <p className={`text-[12px] ${m.positive ? "text-[#526b45]" : "text-[#5b5f64]"}`}>
                            {m.note}
                        </p>
                    </article>
                ))}
            </section>

            {/* Charts */}
            <section className="grid grid-cols-2 gap-6">
                <ChartCard title="Rentals over time" range="Jul – Dec 2026">
                    <ResponsiveContainer width="100%" height={176}>
                        <LineChart data={rentalsData} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
                            <CartesianGrid vertical={false} stroke="#e8e6e0" />
                            <XAxis
                                dataKey="month"
                                tickLine={false}
                                axisLine={false}
                                tick={{ fontSize: 11, fill: "#5b5f64" }}
                            />
                            <YAxis hide domain={["dataMin - 100", "dataMax + 100"]} />
                            <Tooltip />
                            <Line
                                type="monotone"
                                dataKey="rentals"
                                stroke="#526b45"
                                strokeWidth={2}
                                dot={{ r: 4, fill: "#526b45" }}
                            />
                        </LineChart>
                    </ResponsiveContainer>
                </ChartCard>

                <ChartCard title="Revenue by month (₹ Lakhs)" range="Jul – Dec 2026">
                    <ResponsiveContainer width="100%" height={176}>
                        <BarChart data={revenueData} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
                            <CartesianGrid vertical={false} stroke="#e8e6e0" />
                            <XAxis
                                dataKey="month"
                                tickLine={false}
                                axisLine={false}
                                tick={{ fontSize: 11, fill: "#5b5f64" }}
                            />
                            <YAxis hide />
                            <Tooltip />
                            <Bar dataKey="revenue" radius={[4, 4, 0, 0]}>
                                {revenueData.map((d, i) => (
                                    <Cell
                                        key={d.month}
                                        fill={i === revenueData.length - 1 ? "#526b45" : "#dcebdd"}
                                    />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </ChartCard>
            </section>

            {/* Recent orders & open maintenance */}
            <section className="grid grid-cols-12 gap-6">
                <div className="col-span-7 overflow-hidden rounded-xl border border-[#e8e6e0] bg-white">
                    <div className="flex items-center justify-between px-6 pb-4 pt-4 border-b border-[#e8e6e0]">
                        <h2 className="text-[16px] font-semibold text-[#1f2328]">Recent orders</h2>
                        <a href="/admin/orders" className="text-[13px] font-medium text-[#526b45]">
                            View all
                        </a>
                    </div>
                    <AdminTable columns={recentOrderColumns} data={recentOrders} />
                </div>

                <div className="col-span-5 overflow-hidden rounded-xl border border-[#e8e6e0] bg-white">
                    <div className="flex items-center justify-between px-6 pb-4 pt-4 border-b border-[#e8e6e0]">
                        <h2 className="text-[16px] font-semibold text-[#1f2328]">Open maintenance requests</h2>
                        <span className="text-[12px] text-[#5b5f64]">
                            {maintenanceRequests.length} open
                        </span>
                    </div>
                    <ul>
                        {maintenanceRequests.map((r, i) => (
                            <li
                                key={r.id}
                                className={`flex items-start justify-between gap-4 px-4 py-4 ${i > 0 ? "border-t border-[#e8e6e0]" : ""
                                    }`}
                            >
                                <div className="flex flex-col">
                                    <p className="text-[13px] font-medium text-[#1f2328]">
                                        {r.item} • #{r.id}
                                    </p>
                                    <p className="text-[12px] text-[#5b5f64]">
                                        {r.issue} • {r.city}
                                    </p>
                                </div>
                                <StatusBadge status={r.status} />
                            </li>
                        ))}
                    </ul>
                </div>
            </section>
        </div>
    );
}