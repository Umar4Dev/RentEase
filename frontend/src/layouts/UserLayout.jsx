import { Outlet, useLocation } from "react-router-dom";
import UserNavbar from "../components/user/UserNavbar";
import UserFooter from "../components/user/UserFooter";
import { useCart } from "../context/CartContext";

export default function UserLayout({ children }) {
  const { count } = useCart();
  const location = useLocation();
  
  // Home page has no padding, all other pages need padding for fixed navbar
  const isHome = location.pathname === "/";

  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden bg-canvas font-sans text-ink">
      <UserNavbar cartCount={count} overlay={isHome} />
      <main className={`flex-1 ${!isHome ? "mx-auto w-full max-w-[1280px] px-4 pt-20 pb-8 md:px-6 md:pt-24 md:pb-12" : ""}`}>
        {children ?? <Outlet />}
      </main>
      <UserFooter />
    </div>
  );
}