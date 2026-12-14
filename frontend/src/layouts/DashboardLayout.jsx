import { Outlet, useNavigate } from "react-router-dom";
import Sidebar from "../components/admin/Sidebar";
import Topbar from "../components/admin/Topbar";
import { navConfig } from "../components/admin/navConfig";
import { usePortalAuth } from "../context/PortalAuthContext";

export default function DashboardLayout({ role = "admin" }) {
  const navigate = useNavigate();
  const { portalUser, logoutPortal } = usePortalAuth();
  const { items, roleLabel } = navConfig[role];

  const handleLogout = () => {
    logoutPortal();
    navigate(`/${role}/login`, { replace: true });
  };

  return (
    <div className="fixed inset-0 flex overflow-hidden bg-[#f8f7f4] font-sans text-[#1f2328]">
      <Sidebar items={items} />
      <div className="flex h-full min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <Topbar user={portalUser} roleLabel={roleLabel} onLogout={handleLogout} />
        <main className="admin-content-scroll min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-contain">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
