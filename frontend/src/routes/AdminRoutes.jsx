import { Routes, Route } from "react-router-dom";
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
import ManageVendorApplications from "../pages/admin/vendor-applications/ManageVendorApplications";

export default function AdminRoutes() {
  return (
    <Routes>
      <Route element={<DashboardLayout role="admin" />}>
        <Route index element={<AdminDashboard />} />                      {/* /admin                    */}
        <Route path="users" element={<ManageUsers />} />                  {/* /admin/users              */}
        <Route path="vendor-applications" element={<ManageVendorApplications />} />
        <Route path="inventory" element={<ManageInventory />} />          {/* /admin/inventory          */}
        <Route path="inventory/new" element={<ProductForm />} />          {/* /admin/inventory/new      */}
        <Route path="inventory/:productId/edit" element={<ProductForm />} /> {/* /admin/inventory/:id/edit */}
        <Route path="availability" element={<ProductAvailability role="admin" />} />
        <Route path="orders" element={<ManageOrders />} />                {/* /admin/orders             */}
        <Route path="rentals" element={<ManageRentals />} />              {/* /admin/rentals            */}
        <Route path="deliveries" element={<DeliverySchedules role="admin" />} />
        <Route path="maintenance" element={<MaintenanceRequests role="admin" />} />
        <Route path="returns" element={<ReturnsAndDamages role="admin" />} />
        <Route path="disputes" element={<ManageDisputes />} />            {/* /admin/disputes           */}
        <Route path="service-areas" element={<ManageServiceAreas />} />   {/* /admin/service-areas      */}
        <Route path="reports" element={<Reports />} />                    {/* /admin/reports            */}
      </Route>
    </Routes>
  );
}
