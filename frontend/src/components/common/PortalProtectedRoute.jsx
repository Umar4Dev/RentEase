import { Navigate, useLocation } from "react-router-dom";
import { usePortalAuth } from "../../context/PortalAuthContext";

export default function PortalProtectedRoute({ children, role }) {
  const { portalUser } = usePortalAuth();
  const location = useLocation();

  if (!portalUser || portalUser.role !== role) {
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
