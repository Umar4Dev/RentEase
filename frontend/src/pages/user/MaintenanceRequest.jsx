import { useState } from "react";
import { Wrench, Clock, CheckCircle, XCircle } from "lucide-react";

const statusConfig = {
  pending: { bg: "bg-yellow-50", text: "text-yellow-700", border: "border-yellow-200", label: "Pending", icon: Clock },
  "in-progress": { bg: "bg-blue-50", text: "text-blue-700", border: "border-blue-200", label: "In Progress", icon: Wrench },
  completed: { bg: "bg-green-50", text: "text-green-700", border: "border-green-200", label: "Completed", icon: CheckCircle },
  rejected: { bg: "bg-red-50", text: "text-red-700", border: "border-red-200", label: "Rejected", icon: XCircle },
};

export default function MaintenanceRequest() {
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    rental: "",
    issue: "",
    description: "",
    priority: "medium",
  });

  // Mock existing requests
  const [requests] = useState([
    {
      _id: "1",
      status: "in-progress",
      createdAt: "2024-02-01T10:00:00Z",
      rental: { items: [{ product: { name: "3-Seater Premium Linen Sofa" } }] },
      issue: "Damaged leg",
      description: "The front right leg is slightly broken and needs replacement",
      priority: "high",
    },
    {
      _id: "2",
      status: "completed",
      createdAt: "2024-01-15T14:30:00Z",
      rental: { items: [{ product: { name: "260L Frost-Free Double Door Fridge" } }] },
      issue: "Cooling issue",
      description: "Fridge not cooling properly",
      priority: "high",
    },
  ]);

  const handleSubmit = (e) => {
    e.preventDefault();
    // TODO: Submit to API
    alert("Maintenance request submitted! (Mock - API integration pending)");
    setShowForm(false);
    setFormData({ rental: "", issue: "", description: "", priority: "medium" });
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-ink">Maintenance Requests</h1>
          <p className="mt-2 text-muted">Report issues with your rented items</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 rounded-lg bg-primary px-6 py-3 font-semibold text-white transition-all hover:bg-primary-hover"
        >
          <Wrench size={18} />
          {showForm ? "Cancel" : "New Request"}
        </button>
      </div>

      {/* New Request Form */}
      {showForm && (
        <div className="mb-8 rounded-xl border border-line bg-white p-6">
          <h2 className="mb-4 text-lg font-semibold text-ink">Submit Maintenance Request</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-2 block text-sm font-medium text-ink">Select Rental</label>
              <select
                required
                value={formData.rental}
                onChange={(e) => setFormData({ ...formData, rental: e.target.value })}
                className="w-full rounded-lg border border-line px-4 py-3 text-sm text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              >
                <option value="">Choose a rental item</option>
                <option value="1">3-Seater Premium Linen Sofa</option>
                <option value="2">260L Frost-Free Double Door Fridge</option>
                <option value="3">Sheesham Queen Size Bed</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-ink">Issue Type</label>
              <input
                type="text"
                required
                placeholder="e.g., Damaged part, Not working, Cleaning needed"
                value={formData.issue}
                onChange={(e) => setFormData({ ...formData, issue: e.target.value })}
                className="w-full rounded-lg border border-line px-4 py-3 text-sm text-ink placeholder:text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-ink">Description</label>
              <textarea
                required
                rows={4}
                placeholder="Describe the issue in detail..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full rounded-lg border border-line px-4 py-3 text-sm text-ink placeholder:text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-ink">Priority</label>
              <div className="flex gap-3">
                {["low", "medium", "high"].map((priority) => (
                  <label key={priority} className="flex flex-1 cursor-pointer items-center gap-2 rounded-lg border border-line p-3 transition-all hover:border-primary">
                    <input
                      type="radio"
                      name="priority"
                      value={priority}
                      checked={formData.priority === priority}
                      onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                      className="size-4 cursor-pointer text-primary focus:ring-2 focus:ring-primary/20"
                    />
                    <span className="text-sm font-medium capitalize text-ink">{priority}</span>
                  </label>
                ))}
              </div>
            </div>

            <button
              type="submit"
              className="w-full rounded-lg bg-primary py-3 font-semibold text-white transition-all hover:bg-primary-hover"
            >
              Submit Request
            </button>
          </form>
        </div>
      )}

      {/* Existing Requests */}
      <div className="space-y-6">
        <h2 className="text-xl font-semibold text-ink">Your Requests</h2>
        {requests.length === 0 ? (
          <div className="rounded-xl border border-line bg-white p-12 text-center">
            <Wrench size={48} className="mx-auto mb-4 text-muted" />
            <p className="text-muted">No maintenance requests yet</p>
          </div>
        ) : (
          requests.map((req) => {
            const config = statusConfig[req.status];
            const Icon = config.icon;
            return (
              <div key={req._id} className="overflow-hidden rounded-xl border border-line bg-white">
                <div className="flex items-center justify-between border-b border-line bg-sage/5 px-6 py-4">
                  <div>
                    <p className="font-semibold text-ink">{req.issue}</p>
                    <p className="text-sm text-muted">
                      {req.rental.items[0].product.name} · Submitted on{" "}
                      {new Date(req.createdAt).toLocaleDateString("en-IN")}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${config.bg} ${config.text} ${config.border}`}
                    >
                      <Icon size={14} />
                      {config.label}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                        req.priority === "high"
                          ? "bg-red-100 text-red-700"
                          : req.priority === "medium"
                          ? "bg-yellow-100 text-yellow-700"
                          : "bg-gray-100 text-gray-700"
                      }`}
                    >
                      {req.priority}
                    </span>
                  </div>
                </div>
                <div className="p-6">
                  <p className="text-sm text-muted">{req.description}</p>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
