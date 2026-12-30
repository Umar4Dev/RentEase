import {
    LineChart,
    Line,
    BarChart,
    Bar,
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
    Pending: "bg-sage",
    Open: "bg-sage",
    Active: "bg-green-100",
    "In progress": "bg-green-100",
};

const recentOrderColumns = [
    { key: "id", header: "Order ID", width: "110px", cellClassName: "font-medium" },
    { key: "customer", header: "Customer", width: "180px" },
    { key: "city", header: "City", width: "130px", cellClassName: "text-muted" },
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
            className={`inline-flex rounded-full px-2 py-[1.5px] text-xs font-medium tracking-wide text-ink ${statusStyles[status]}`}
        >
            {status}
        </span>
    );
}

function MetricCard({ label, value, change, isPositive }) {
    return (
        <div className="flex flex-col gap-1 rounded-xl border border-line bg-white p-4">
            <p className="text-xs font-medium text-muted">{label}</p>
            <p className="text-2xl font-semibold text-ink">{value}</p>
            {change && (
                <p className={`text-xs ${isPositive ? "text-primary" : "text-muted"}`}>
                    {change}
                </p>
            )}
        </div>
    );
}

export default function AdminDashboard() {
    return (
        <div className="flex flex-col gap-6 p-6">
            <div>
                <h1 className="text-2xl font-semibold text-ink">Dashboard Overview</h1>
                <p className="mt-1 text-sm text-muted">Monitor your rental platform performance</p>
            </div>

            {/* Key Metrics - Based on PRD */}
            <section className="grid gap-4">
                {/* Top Row - 2 Cards */}
                <div className="grid gap-4 sm:grid-cols-2">
                    <MetricCard
                        label={metrics[0].label}
                        value={metrics[0].value}
                        change={metrics[0].note}
                        isPositive={metrics[0].positive}
                    />
                    <MetricCard
                        label={metrics[1].label}
                        value={metrics[1].value}
                        change={metrics[1].note}
                        isPositive={metrics[1].positive}
                    />
                </div>
                {/* Bottom Row - 3 Cards */}
                <div className="grid gap-4 sm:grid-cols-3">
                    <MetricCard
                        label={metrics[2].label}
                        value={metrics[2].value}
                        change={metrics[2].note}
                        isPositive={metrics[2].positive}
                    />
                    <MetricCard
                        label={metrics[3].label}
                        value={metrics[3].value}
                        change={metrics[3].note}
                        isPositive={metrics[3].positive}
                    />
                    <MetricCard
                        label={metrics[4].label}
                        value={metrics[4].value}
                        change={metrics[4].note}
                        isPositive={metrics[4].positive}
                    />
                </div>
            </section>

            {/* Charts - Rental & Revenue Trends */}
            <section className="grid gap-4 lg:grid-cols-2">
                {/* Rental Trend Chart */}
                <div className="flex flex-col gap-4 rounded-xl border border-line bg-white p-5">
                    <div className="flex items-center justify-between">
                        <h2 className="text-base font-semibold text-ink">Active Rentals Trend</h2>
                        <span className="text-xs text-muted">Last 6 months</span>
                    </div>
                    <ResponsiveContainer width="100%" height={200}>
                        <LineChart data={rentalsData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                            <CartesianGrid vertical={false} stroke="#E8E5DB" />
                            <XAxis
                                dataKey="month"
                                tickLine={false}
                                axisLine={false}
                                tick={{ fontSize: 11, fill: "#7A6555" }}
                            />
                            <YAxis hide />
                            <Tooltip />
                            <Line
                                type="monotone"
                                dataKey="rentals"
                                stroke="#D4845C"
                                strokeWidth={2}
                                dot={{ r: 4, fill: "#D4845C" }}
                            />
                        </LineChart>
                    </ResponsiveContainer>
                </div>

                {/* Revenue Chart */}
                <div className="flex flex-col gap-4 rounded-xl border border-line bg-white p-5">
                    <div className="flex items-center justify-between">
                        <h2 className="text-base font-semibold text-ink">Monthly Revenue (₹ Lakhs)</h2>
                        <span className="text-xs text-muted">Last 6 months</span>
                    </div>
                    <ResponsiveContainer width="100%" height={200}>
                        <BarChart data={revenueData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                            <CartesianGrid vertical={false} stroke="#E8E5DB" />
                            <XAxis
                                dataKey="month"
                                tickLine={false}
                                axisLine={false}
                                tick={{ fontSize: 11, fill: "#7A6555" }}
                            />
                            <YAxis hide />
                            <Tooltip />
                            <Bar dataKey="revenue" fill="#D4845C" radius={[4, 4, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </section>

            {/* Recent Activity - Orders & Maintenance */}
            <section className="grid gap-4 lg:grid-cols-3">
                {/* Recent Orders */}
                <div className="col-span-2 overflow-hidden rounded-xl border border-line bg-white">
                    <div className="flex items-center justify-between border-b border-line px-5 py-4">
                        <h2 className="text-base font-semibold text-ink">Recent Orders</h2>
                        <a href="/admin/orders" className="text-sm font-medium text-primary hover:underline">
                            View all
                        </a>
                    </div>
                    <AdminTable columns={recentOrderColumns} data={recentOrders} />
                </div>

                {/* Maintenance Requests */}
                <div className="overflow-hidden rounded-xl border border-line bg-white">
                    <div className="flex items-center justify-between border-b border-line px-5 py-4">
                        <h2 className="text-base font-semibold text-ink">Maintenance</h2>
                        <span className="text-xs text-muted">
                            {maintenanceRequests.length} open
                        </span>
                    </div>
                    <ul>
                        {maintenanceRequests.map((r, i) => (
                            <li
                                key={r.id}
                                className={`flex items-start justify-between gap-3 px-4 py-3 ${i > 0 ? "border-t border-line" : ""
                                    }`}
                            >
                                <div className="flex flex-col">
                                    <p className="text-sm font-medium text-ink">
                                        {r.item}
                                    </p>
                                    <p className="text-xs text-muted">
                                        #{r.id} • {r.city}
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