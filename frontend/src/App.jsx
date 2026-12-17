import { Navigate, Routes, Route } from "react-router-dom";

import UserRoutes from "./routes/UserRoutes";
import AdminRoutes from "./routes/AdminRoutes";
import PortalLogin from "./pages/portal-auth/PortalLogin";
import PortalProtectedRoute from "./components/common/PortalProtectedRoute";
import { PortalAuthProvider } from "./context/PortalAuthContext";
import { ResetPasswordPage } from "./pages/auth/AuthActionPages";

export default function App() {
  return (
    <PortalAuthProvider>
      <Routes>
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/admin/login" element={<PortalLogin />} />
        <Route
          path="/admin/*"
          element={
            <PortalProtectedRoute role="admin">
              <AdminRoutes />
            </PortalProtectedRoute>
          }
        />
        <Route path="/vendor/*" element={<Navigate to="/" replace />} />
        <Route path="/*" element={<UserRoutes />} />
      </Routes>
    </PortalAuthProvider>
  );
}