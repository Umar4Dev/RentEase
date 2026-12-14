import { Routes, Route } from "react-router-dom";

import UserRoutes from "./routes/UserRoutes";
import AdminRoutes from "./routes/AdminRoutes";
import VendorRoutes from "./routes/VendorRoutes";
import PortalLogin from "./pages/portal-auth/PortalLogin";
import PortalProtectedRoute from "./components/common/PortalProtectedRoute";
import { PortalAuthProvider } from "./context/PortalAuthContext";
import UserLayout from "./layouts/UserLayout";
import VendorApplication from "./pages/vendor/VendorApplication";
import { ResetPasswordPage, VerifyEmailPage } from "./pages/auth/AuthActionPages";

export default function App() {
  return (
    <PortalAuthProvider>
      <Routes>
        <Route path="/verify-email" element={<VerifyEmailPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route
          path="/vendor/apply"
          element={
            <UserLayout>
              <VendorApplication />
            </UserLayout>
          }
        />
        <Route path="/admin/login" element={<PortalLogin role="admin" />} />
        <Route path="/vendor/login" element={<PortalLogin role="vendor" />} />
        <Route
          path="/admin/*"
          element={
            <PortalProtectedRoute role="admin">
              <AdminRoutes />
            </PortalProtectedRoute>
          }
        />
        <Route
          path="/vendor/*"
          element={
            <PortalProtectedRoute role="vendor">
              <VendorRoutes />
            </PortalProtectedRoute>
          }
        />
        <Route path="/*" element={<UserRoutes />} />
      </Routes>
    </PortalAuthProvider>
  );
}