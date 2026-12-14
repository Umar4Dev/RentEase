import { Navigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function ProtectedRoute({ children, roles }) {
  const { user, isLoading } = useAuth();

  if (isLoading) return null;
  if (!user) return <Navigate to="/login" replace />;
  const userRoles = Array.isArray(user.roles) ? user.roles : [user.role];
  if (roles && !roles.some((role) => userRoles.includes(role))) {
    return <Navigate to="/" replace />;
  }

  return children;
}
