import { Navigate, useLocation } from "react-router-dom";
import { usePortalAuth } from "../../context/PortalAuthContext";

export default function PortalProtectedRoute({ children, role }) {
  const { portalUser, isLoading } = usePortalAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <p className="p-6 text-sm text-muted" role="status">
        Checking your session...
      </p>
    );
  }

  const roles = Array.isArray(portalUser?.roles)
    ? portalUser.roles
    : [portalUser?.role];
  if (!roles.includes(role)) {
    return (
      <Navigate
        to={`/${role}/login`}
        state={{ from: location }}
        replace
      />
    );
  }

  return children;
}
