import { Routes, Route } from "react-router-dom";

import VendorDashboard from "../pages/vendor/VendorDashboard";
import MyProducts from "../pages/vendor/MyProducts";


export default function VendorRoutes() {
    return (
        <Routes>
            <Route index element={<VendorDashboard />} />         {/* /vendor           */}
            <Route path="products" element={<MyProducts />} />    {/* /vendor/products  */}
        </Routes>
    );
}