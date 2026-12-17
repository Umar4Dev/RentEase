import { useEffect, useMemo, useState } from "react";
import { Search, UserRoundCheck, UserRoundX } from "lucide-react";
import AdminPageHeader from "../../../components/admin/AdminPageHeader";
import AdminStatusBadge from "../../../components/admin/AdminStatusBadge";
import AdminTable from "../../../components/admin/AdminTable";
import { adminUsersApi } from "../../../api/modules/adminUsers";
import { useAuth } from "../../../context/AuthContext";

const roleLabels = { user: "Customer", vendor: "Vendor", admin: "Admin" };
const roleValues = { Customer: "user", Admin: "admin" };

const toAdminUser = (user) => {
  const mappedUser = { ...user };
  if (user.role) mappedUser.role = roleLabels[user.role] || "Customer";
  if (user.status) {
    mappedUser.status = user.status === "suspended" ? "Suspended" : "Active";
  }
  if (user.createdAt) {
    mappedUser.joined = new Date(user.createdAt).toLocaleDateString("en-IN");
  }
  return mappedUser;
};

export default function ManageUsers() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [savingUserId, setSavingUserId] = useState("");

  const loadUsers = async () => {
    const data = await adminUsersApi.list();
    setUsers(data.users.map(toAdminUser));
  };

  const retryLoadUsers = async () => {
    setError("");
    setIsLoading(true);
    try {
      await loadUsers();
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to load users. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    adminUsersApi
      .list()
      .then((data) => {
        if (active) setUsers(data.users.map(toAdminUser));
      })
      .catch((requestError) => {
        if (active) {
          setError(
            requestError.response?.data?.message ||
              "Unable to load users. Please try again.",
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

  const filteredUsers = useMemo(() => {
    const query = search.trim().toLowerCase();
    return users.filter((user) => {
      const matchesSearch =
        !query ||
        [user.name, user.email, user.phone, user.id]
          .some((value) => value?.toLowerCase().includes(query));
      return matchesSearch && (!role || user.role === role) && (!status || user.status === status);
    });
  }, [users, search, role, status]);

  const toggleStatus = async (user) => {
    const nextStatus = user.status === "Active" ? "Suspended" : "Active";
    setError("");
    setSavingUserId(user.id);
    try {
      const data = await adminUsersApi.updateStatus(user.id, {
        status: nextStatus.toLowerCase(),
      });
      setUsers((current) =>
        current.map((item) =>
          item.id === user.id ? { ...item, ...toAdminUser(data.user) } : item,
        ),
      );
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to update this user's status.",
      );
    } finally {
      setSavingUserId("");
    }
  };

  const changeRole = async (userId, nextRole) => {
    setError("");
    setSavingUserId(userId);
    try {
      const data = await adminUsersApi.updateRoles(userId, {
        roles: [roleValues[nextRole]],
      });
      setUsers((current) =>
        current.map((item) =>
          item.id === userId ? { ...item, ...toAdminUser(data.user) } : item,
        ),
      );
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to update this user's role.",
      );
    } finally {
      setSavingUserId("");
    }
  };

  const columns = [
    {
      key: "user",
      header: "User",
      width: "250px",
      render: (user) => (
        <div>
          <p className="font-medium text-[#1f2328]">{user.name}</p>
          <p className="mt-0.5 text-[11px] text-[#6b6f65]">{user.email}</p>
        </div>
      ),
    },
    { key: "id", header: "User ID", width: "100px", cellClassName: "text-[#6b6f65]" },
    { key: "phone", header: "Phone", width: "145px" },
    {
      key: "role",
      header: "Role",
      width: "115px",
      render: (user) => user.role === "Vendor" ? (
          <span className="text-[11px] text-[#5b5f64]">Vendor</span>
        ) : (
          <select
            value={user.role}
            onChange={(event) => changeRole(user.id, event.target.value)}
            disabled={savingUserId === user.id || currentUser?.id === user.id}
            aria-label={`Change role for ${user.name}`}
            className="h-8 rounded-md border border-[#e8e6e0] bg-white px-2 text-[11px] text-[#1f2328]"
          >
            <option value="Customer">Customer</option>
            <option value="Admin">Admin</option>
          </select>
        ),
    },
    { key: "joined", header: "Joined", width: "120px", cellClassName: "text-[#6b6f65]" },
    { key: "rentals", header: "Rentals", width: "85px" },
    {
      key: "status",
      header: "Status",
      width: "110px",
      render: (user) => <AdminStatusBadge status={user.status} />,
    },
    {
      key: "actions",
      header: "Actions",
      width: "76px",
      render: (user) => {
        const isActive = user.status === "Active";
        const ActionIcon = isActive ? UserRoundX : UserRoundCheck;
        const actionLabel = isActive ? "Suspend" : "Activate";
        return (
          <button
            type="button"
            onClick={() => toggleStatus(user)}
            disabled={savingUserId === user.id || currentUser?.id === user.id}
            aria-label={`${actionLabel} ${user.name}`}
            title={`${actionLabel} ${user.name}`}
            className={`flex h-7 w-7 items-center justify-center rounded-md ${
              isActive
                ? "text-[#ba1a1a] hover:bg-[#ffedea]"
                : "text-[#526b45] hover:bg-[#e7eadf]"
            }`}
          >
            <ActionIcon size={15} />
          </button>
        );
      },
    },
  ];

  return (
    <div className="flex flex-col gap-5 p-6">
      <AdminPageHeader
        title="Manage users"
        description="Review customer, existing vendor, and admin accounts; manage access."
        count={`${users.length} total`}
      />

      {error && (
        <p role="alert" className="rounded-lg border border-[#f1c7c2] bg-[#fff4f2] px-4 py-3 text-sm text-[#8b2822]">
          {error}
          <button type="button" onClick={retryLoadUsers} className="ml-3 font-semibold underline">
            Retry
          </button>
        </p>
      )}

      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[#e8e6e0] bg-white p-3">
        <label className="relative min-w-56 flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#77776d]" />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search name, email, phone or ID"
            className="h-9 w-full rounded-lg border border-[#e8e6e0] bg-[#f8f7f4] pl-9 pr-3 text-xs outline-none focus:ring-2 focus:ring-[#526b45]/20"
          />
        </label>
        <select
          value={role}
          onChange={(event) => setRole(event.target.value)}
          aria-label="Filter users by role"
          className="h-9 rounded-lg border border-[#e8e6e0] bg-white px-3 text-xs text-[#1f2328]"
        >
          <option value="">All roles</option>
          <option value="Customer">Customers</option>
          <option value="Vendor">Vendors</option>
          <option value="Admin">Admins</option>
        </select>
        <select
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          aria-label="Filter users by status"
          className="h-9 rounded-lg border border-[#e8e6e0] bg-white px-3 text-xs text-[#1f2328]"
        >
          <option value="">All statuses</option>
          <option value="Active">Active</option>
          <option value="Suspended">Suspended</option>
        </select>
      </div>

      <div className="overflow-hidden rounded-xl border border-[#e8e6e0] bg-white">
        <AdminTable
          columns={columns}
          data={isLoading ? [] : filteredUsers}
          getRowKey={(user) => user.id}
          emptyMessage="No users match these filters."
        />
      </div>
    </div>
  );
}
