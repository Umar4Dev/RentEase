
import { useAuth } from "./context/AuthContext";
import { Navigate, Routes, Route } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import UserRoutes from "./routes/UserRoutes";
import AdminRoutes from "./routes/AdminRoutes";
import PortalLogin from "./pages/portal-auth/PortalLogin";
import PortalProtectedRoute from "./components/common/PortalProtectedRoute";
import { PortalAuthProvider } from "./context/PortalAuthContext";
import { ResetPasswordPage } from "./pages/auth/AuthActionPages";

function CustomerArea() {
  const { user, isLoading } = useAuth();
  if (isLoading) return null;

  const isAdmin = user?.roles?.includes("admin") || user?.role === "admin";
  return isAdmin ? <Navigate to="/admin/dashboard" replace /> : <UserRoutes />;
}

export default function App() {
  return (
    <PortalAuthProvider>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: "#fff",
            color: "#2c1810",
            border: "1px solid #e8e6e0",
            borderRadius: "12px",
            padding: "12px 16px",
            fontSize: "14px",
          },
          success: {
            iconTheme: {
              primary: "#d4825d",
              secondary: "#fff",
            },
          },
          error: {
            iconTheme: {
              primary: "#dc2626",
              secondary: "#fff",
            },
            style: {
              background: "#fff",
              color: "#2c1810",
            },
          },
        }}
      />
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
        <Route path="/*" element={<CustomerArea />} />
      </Routes>
    </PortalAuthProvider>
  );
}