const statusStyles = {
  Active: "bg-[#e2eee2] text-[#315d32]",
  Available: "bg-[#e2eee2] text-[#315d32]",
  Resolved: "bg-[#e2eee2] text-[#315d32]",
  Returned: "bg-[#e2eee2] text-[#315d32]",
  Confirmed: "bg-[#e6edf7] text-[#355477]",
  "Out for delivery": "bg-[#e6edf7] text-[#355477]",
  "Under review": "bg-[#e6edf7] text-[#355477]",
  "In progress": "bg-[#e6edf7] text-[#355477]",
  "Return requested": "bg-[#ffedd5] text-[#9a3412]",
  "Pickup scheduled": "bg-[#e6edf7] text-[#355477]",
  "Under inspection": "bg-[#e6edf7] text-[#355477]",
  Pending: "bg-[#fff1d6] text-[#76510b]",
  "Due soon": "bg-[#fff1d6] text-[#76510b]",
  Open: "bg-[#fff1d6] text-[#76510b]",
  "Low stock": "bg-[#fff1d6] text-[#76510b]",
  Inactive: "bg-[#f0efec] text-[#5b5f64]",
  Completed: "bg-[#f0efec] text-[#5b5f64]",
  Unavailable: "bg-[#f0efec] text-[#5b5f64]",
  "Out of stock": "bg-[#fde8e6] text-[#8b2822]",
  Suspended: "bg-[#fde8e6] text-[#8b2822]",
  Cancelled: "bg-[#fde8e6] text-[#8b2822]",
  Closed: "bg-[#f0efec] text-[#5b5f64]",
  Delivery: "bg-[#e6edf7] text-[#355477]",
  Pickup: "bg-[#f0efec] text-[#5b5f64]",
  Scheduled: "bg-[#e6edf7] text-[#355477]",
  Delayed: "bg-[#fde8e6] text-[#8b2822]",
  "Damage reported": "bg-[#fde8e6] text-[#8b2822]",
  High: "bg-[#fde8e6] text-[#8b2822]",
  Medium: "bg-[#fff1d6] text-[#76510b]",
  Low: "bg-[#e2eee2] text-[#315d32]",
};

export default function AdminStatusBadge({ status }) {
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-2 py-1 text-[11px] font-medium ${
        statusStyles[status] ?? "bg-[#f0efec] text-[#5b5f64]"
      }`}
    >
      {status}
    </span>
  );
}
