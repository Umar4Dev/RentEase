import { Routes, Route, Navigate } from "react-router-dom";
import DashboardLayout from "../layouts/DashboardLayout";
import AdminDashboard from "../pages/admin/AdminDashboard";
import ManageUsers from "../pages/admin/users/ManageUsers";
import ManageInventory from "../pages/admin/inventory/ManageInventory";
import ManageOrders from "../pages/admin/orders/ManageOrders";
import ManageRentals from "../pages/admin/rentals/ManageRentals";
import ManageDisputes from "../pages/admin/disputes/ManageDisputes";
import ManageServiceAreas from "../pages/admin/service-areas/ManageServiceAreas";
import Reports from "../pages/admin/reports/Reports";
import ProductForm from "../pages/admin/inventory/ProductForm";
import DeliverySchedules from "../pages/operations/DeliverySchedules";
import MaintenanceRequests from "../pages/operations/MaintenanceRequests";
import ProductAvailability from "../pages/operations/ProductAvailability";
import ReturnsAndDamages from "../pages/operations/ReturnsAndDamages";

export default function AdminRoutes() {
  return (
    <Routes>
      <Route element={<DashboardLayout role="admin" />}>
        <Route index element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="users" element={<ManageUsers />} />                  {/* /admin/users              */}
        <Route path="inventory" element={<ManageInventory />} />          {/* /admin/inventory          */}
        <Route path="inventory/new" element={<ProductForm />} />          {/* /admin/inventory/new      */}
        <Route path="inventory/:productId/edit" element={<ProductForm />} /> {/* /admin/inventory/:id/edit */}
        <Route path="availability" element={<ProductAvailability />} />
        <Route path="orders" element={<ManageOrders />} />                {/* /admin/orders             */}
        <Route path="rentals" element={<ManageRentals />} />              {/* /admin/rentals            */}
        <Route path="deliveries" element={<DeliverySchedules />} />
        <Route path="maintenance" element={<MaintenanceRequests />} />
        <Route path="returns" element={<ReturnsAndDamages />} />
        <Route path="disputes" element={<ManageDisputes />} />            {/* /admin/disputes           */}
        <Route path="service-areas" element={<ManageServiceAreas />} />   {/* /admin/service-areas      */}
        <Route path="reports" element={<Reports />} />                    {/* /admin/reports            */}
      </Route>
    </Routes>
  );
}
