import { Routes, Route } from "react-router-dom";

import AuthLayout from "./layouts/AuthLayout";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";

import UserRoutes from "./routes/UserRoutes";
import AdminRoutes from "./routes/AdminRoutes";
import VendorRoutes from "./routes/VendorRoutes";

export default function App() {
  return (
    <Routes>
      {/* Login / Register */}
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Route>

      {/* One line per portal. Each portal keeps its own routes file. */}
      <Route path="/admin/*" element={<AdminRoutes />} />
      <Route path="/vendor/*" element={<VendorRoutes />} />
      <Route path="/*" element={<UserRoutes />} />
    </Routes>
  );
}