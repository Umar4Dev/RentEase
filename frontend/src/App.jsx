import { Routes, Route } from "react-router-dom";

import UserRoutes from "./routes/UserRoutes";
import AdminRoutes from "./routes/AdminRoutes";
import VendorRoutes from "./routes/VendorRoutes";

export default function App() {
  return (
    <Routes>
      {/* One line per portal. Each portal keeps its own routes file. */}
      <Route path="/admin/*" element={<AdminRoutes />} />
      <Route path="/vendor/*" element={<VendorRoutes />} />
      <Route path="/*" element={<UserRoutes />} />
    </Routes>
  );
}