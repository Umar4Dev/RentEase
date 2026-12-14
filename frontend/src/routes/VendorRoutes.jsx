import { Routes, Route } from "react-router-dom";
import DashboardLayout from "../layouts/DashboardLayout";

// Vendor Pages
import VendorDashboard from "../pages/vendor/VendorDashboard";
import MyProducts from "../pages/vendor/MyProducts";
import ProductForm from "../pages/admin/inventory/ProductForm";
import DeliverySchedules from "../pages/operations/DeliverySchedules";
import MaintenanceRequests from "../pages/operations/MaintenanceRequests";
import ProductAvailability from "../pages/operations/ProductAvailability";
import ReturnsAndDamages from "../pages/operations/ReturnsAndDamages";

export default function VendorRoutes() {
  return (
    <Routes>
      <Route element={<DashboardLayout role="vendor" />}>
        <Route index element={<VendorDashboard />} />                        {/* /vendor                        */}
        <Route path="products" element={<MyProducts />} />                   {/* /vendor/products               */}
        <Route path="products/new" element={<ProductForm basePath="/vendor/products" />} />
        <Route path="products/:productId/edit" element={<ProductForm basePath="/vendor/products" />} />
        <Route path="availability" element={<ProductAvailability role="vendor" />} />
        <Route path="schedules" element={<DeliverySchedules role="vendor" />} />
        <Route path="maintenance" element={<MaintenanceRequests role="vendor" />} />
        <Route path="returns" element={<ReturnsAndDamages role="vendor" />} />
      </Route>
    </Routes>
  );
}
