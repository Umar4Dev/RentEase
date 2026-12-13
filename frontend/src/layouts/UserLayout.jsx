import { Outlet, useLocation } from "react-router-dom";
import UserNavbar from "../components/user/UserNavbar";
import UserFooter from "../components/user/UserFooter";
import { useCart } from "../context/CartContext";

export default function UserLayout({ children }) {
  const { count } = useCart();
  const location = useLocation();
  
  // Use overlay navbar on home page
  const isHome = location.pathname === "/";

  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden bg-canvas font-sans text-ink">
      <UserNavbar cartCount={count} overlay={isHome} />
      <main className={`flex-1 ${isHome ? "" : "mx-auto w-full max-w-[1280px] px-4 py-8 md:px-6 md:py-12"}`}>
        {children ?? <Outlet />}
      </main>
      <UserFooter />
    </div>
  );
}