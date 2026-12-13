import { Routes, Route } from "react-router-dom";
import UserLayout from "../layouts/UserLayout";

import Home from "../pages/user/Home";
import Products from "../pages/user/Products";
import ProductDetails from "../pages/user/ProductDetails";
import Cart from "../pages/user/Cart";
import Checkout from "../pages/user/Checkout";
import OrderConfirmed from "../pages/user/OrderConfirmed";
import MyRentals from "../pages/user/MyRentals";
import ExtendReturn from "../pages/user/ExtendReturn";
import MaintenanceRequest from "../pages/user/MaintenanceRequest";

// User portal  ->  URLs start from  /
// Note: Login/Register handled via modal, not separate routes
export default function UserRoutes() {
    return (
        <Routes>
            <Route element={<UserLayout />}>
                <Route index element={<Home />} />                              {/* /                      */}
                <Route path="shop" element={<Products />} />                    {/* /shop                  */}
                <Route path="product" element={<ProductDetails />} />           {/* /product               */}
                <Route path="cart" element={<Cart />} />                        {/* /cart                  */}
                <Route path="checkout" element={<Checkout />} />                {/* /checkout              */}
                <Route path="order-confirmed" element={<OrderConfirmed />} />   {/* /order-confirmed       */}
                <Route path="my-rentals" element={<MyRentals />} />             {/* /my-rentals            */}
                <Route path="my-rentals/:id" element={<ExtendReturn />} />      {/* /my-rentals/1          */}
                <Route path="maintenance" element={<MaintenanceRequest />} />   {/* /maintenance           */}
            </Route>
        </Routes>
    );
}