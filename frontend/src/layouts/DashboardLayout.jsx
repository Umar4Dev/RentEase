import { useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import Sidebar from "../components/admin/Sidebar";
import Topbar from "../components/admin/Topbar";
import { navConfig } from "../components/admin/navConfig";
import { usePortalAuth } from "../context/PortalAuthContext";

export default function DashboardLayout({ role = "admin" }) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { portalUser, logoutPortal } = usePortalAuth();
  const [logoutError, setLogoutError] = useState("");
  const { items, roleLabel } = navConfig[role];
  const pageTitle =
    items.find(
      ({ to }) => pathname === to || pathname.startsWith(`${to}/`),
    )?.label || (pathname === `/${role}` ? "Dashboard" : roleLabel);

  const handleLogout = async () => {
    setLogoutError("");
    try {
      await logoutPortal();
      toast.success("Logged out successfully");
      navigate(`/${role}/login`, { replace: true });
    } catch (error) {
      const errorMsg = error.response?.data?.message || "Unable to revoke this session. Please try signing out again.";
      toast.error(errorMsg);
      setLogoutError(errorMsg);
    }
  };

  return (
    <div className="fixed inset-0 flex overflow-hidden bg-canvas font-sans text-ink">
      <Sidebar items={items} />
      <div className="flex h-full min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <Topbar
          title={pageTitle}
          user={portalUser}
          roleLabel={roleLabel}
          onLogout={handleLogout}
        />
        {logoutError && (
          <p role="alert" className="border-b border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700">
            {logoutError}
          </p>
        )}
        <main className="admin-content-scroll min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-contain">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
