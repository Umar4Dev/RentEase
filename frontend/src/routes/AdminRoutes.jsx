import { Routes, Route } from "react-router-dom";

import AdminDashboard from "../pages/admin/AdminDashboard";
import MyProducts from "../pages/admin/MyProducts";


export default function AdminRoutes() {
  return (
    <Routes>
      <Route index element={<AdminDashboard />} />          {/* /admin           */}
      <Route path="products" element={<MyProducts />} />    {/* /admin/products  */}
    </Routes>
  );
}