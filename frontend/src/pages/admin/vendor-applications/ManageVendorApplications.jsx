import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import { vendorApplicationsApi } from "../../../api/modules/vendorApplications";
import AdminPageHeader from "../../../components/admin/AdminPageHeader";
import AdminStatusBadge from "../../../components/admin/AdminStatusBadge";
import AdminTable from "../../../components/admin/AdminTable";

const statuses = ["pending", "approved", "rejected"];
const formatStatus = (status) =>
  status.charAt(0).toUpperCase() + status.slice(1);

function mapApplication(application) {
  return {
    ...application,
    id: application._id,
    applicant: application.user?.name || "Applicant",
    email: application.user?.email || "",
    phone: application.phone || application.user?.phone || "—",
    submitted: new Date(application.createdAt).toLocaleDateString("en-IN"),
    statusLabel: formatStatus(application.status),
  };
}

export default function ManageVendorApplications() {
  const [applications, setApplications] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("pending");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [savingApplicationId, setSavingApplicationId] = useState("");

  const loadApplications = async (status = statusFilter) => {
    const data = await vendorApplicationsApi.list(
      status ? { status } : undefined,
    );
    setApplications(data.applications.map(mapApplication));
  };

  useEffect(() => {
    let active = true;
    vendorApplicationsApi
      .list({ status: "pending" })
      .then((data) => {
        if (active) setApplications(data.applications.map(mapApplication));
      })
      .catch((requestError) => {
        if (active) {
          setError(
            requestError.response?.data?.message ||
              "Unable to load vendor applications.",
          );
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const filteredApplications = useMemo(() => {
    const query = search.trim().toLowerCase();
    return applications.filter((application) =>
      [
        application.applicant,
        application.email,
        application.businessName,
        application.city,
        application.phone,
      ].some((value) => value?.toLowerCase().includes(query)),
    );
  }, [applications, search]);

  const changeStatus = async (applicationId, status) => {
    setError("");
    setSavingApplicationId(applicationId);
    try {
      await vendorApplicationsApi.review(applicationId, { status });
      await loadApplications();
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to review this application.",
      );
    } finally {
      setSavingApplicationId("");
    }
  };

  const columns = [
    {
      key: "applicant",
      header: "Applicant",
      width: "210px",
      render: (application) => (
        <div>
          <p className="font-medium">{application.applicant}</p>
          <p className="mt-0.5 text-[11px] text-[#6b6f65]">{application.email}</p>
        </div>
      ),
    },
    { key: "businessName", header: "Business", width: "180px" },
    { key: "phone", header: "Phone", width: "130px" },
    { key: "city", header: "City", width: "110px" },
    { key: "submitted", header: "Submitted", width: "110px" },
    {
      key: "status",
      header: "Status",
      width: "110px",
      render: (application) => (
        <AdminStatusBadge status={application.statusLabel} />
      ),
    },
    {
      key: "actions",
      header: "Review",
      width: "170px",
      render: (application) =>
        application.status === "pending" ? (
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => changeStatus(application.id, "approved")}
              disabled={savingApplicationId === application.id}
              className="rounded-md bg-[#526b45] px-2 py-1 text-[11px] font-medium text-white disabled:opacity-50"
            >
              Approve
            </button>
            <button
              type="button"
              onClick={() => changeStatus(application.id, "rejected")}
              disabled={savingApplicationId === application.id}
              className="rounded-md border border-[#e8e6e0] px-2 py-1 text-[11px] font-medium text-[#1f2328] disabled:opacity-50"
            >
              Reject
            </button>
          </div>
        ) : (
          application.decisionNote || "Reviewed"
        ),
    },
  ];

  const handleStatusFilter = async (status) => {
    setStatusFilter(status);
    setError("");
    setIsLoading(true);
    try {
      await loadApplications(status);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to load vendor applications.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-5 p-6">
      <AdminPageHeader
        title="Vendor applications"
        description="Review applications before granting vendor access."
        count={`${applications.length} applications`}
      />

      {error && (
        <p role="alert" className="rounded-lg border border-[#f1c7c2] bg-[#fff4f2] px-4 py-3 text-sm text-[#8b2822]">
          {error}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[#e8e6e0] bg-white p-3">
        <label className="relative min-w-56 flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#77776d]" />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search applicant or business"
            className="h-9 w-full rounded-lg border border-[#e8e6e0] bg-[#f8f7f4] pl-9 pr-3 text-xs outline-none focus:ring-2 focus:ring-[#526b45]/20"
          />
        </label>
        <select
          value={statusFilter}
          onChange={(event) => handleStatusFilter(event.target.value)}
          aria-label="Filter applications by status"
          className="h-9 rounded-lg border border-[#e8e6e0] bg-white px-3 text-xs"
        >
          <option value="">All statuses</option>
          {statuses.map((status) => (
            <option key={status} value={status}>{formatStatus(status)}</option>
          ))}
        </select>
      </div>

      <div className="overflow-hidden rounded-xl border border-[#e8e6e0] bg-white">
        <AdminTable
          columns={columns}
          data={isLoading ? [] : filteredApplications}
          getRowKey={(application) => application.id}
          emptyMessage={isLoading ? "Loading applications…" : "No applications match these filters."}
        />
      </div>
    </div>
  );
}
