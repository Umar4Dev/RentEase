
import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  ChevronDown,
  Home as HomeIcon,
  Search,
  ShoppingCart,
  LogIn,
  LogOut,
  Menu,
  X,
  User,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { AUTH_REQUIRED_EVENT } from "../../utils/authPrompt";
import AuthModal from "./AuthModal";
import { useCart } from "../../context/CartContext";

const links = [
  { to: "/", label: "Home", end: true },
  { to: "/shop", label: "Explore" },
  { to: "/shop?category=furniture", label: "Furniture" },
  { to: "/shop?category=appliances", label: "Appliances" },
  { href: "/#how-it-works", label: "How It Works" },
];

export default function UserNavbar({ cartCount = 0, overlay = false }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState("login");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [logoutError, setLogoutError] = useState("");
  const pendingAuthAction = useRef(null);
  const accountMenuRef = useRef(null);
  const { user, logout } = useAuth();
  const { clearCart } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    const handleAuthRequired = (event) => {
      pendingAuthAction.current =
        typeof event.detail?.afterLogin === "function"
          ? event.detail.afterLogin
          : null;
      setAuthMode("login");
      setAuthModalOpen(true);
      setMobileMenuOpen(false);
    };

    window.addEventListener(AUTH_REQUIRED_EVENT, handleAuthRequired);
    return () =>
      window.removeEventListener(AUTH_REQUIRED_EVENT, handleAuthRequired);
  }, []);

  useEffect(() => {
    const closeAccountMenu = (event) => {
      if (!accountMenuRef.current?.contains(event.target)) {
        setAccountMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", closeAccountMenu);
    return () => document.removeEventListener("mousedown", closeAccountMenu);
  }, []);

  const baseClasses = overlay
    ? "fixed top-0 left-0 right-0 z-50 bg-gradient-to-r from-primary via-primary to-primary/95 backdrop-blur-sm text-white shadow-lg"
    : "sticky top-0 z-50 bg-gradient-to-r from-primary via-primary to-primary/95 text-white shadow-md";

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      console.log("Search:", searchQuery);
    }
  };

  const openAuthModal = (mode) => {
    pendingAuthAction.current = null;
    setAuthMode(mode);
    setAuthModalOpen(true);
    setMobileMenuOpen(false);
  };

  const handleLoginSuccess = () => {
    const afterLogin = pendingAuthAction.current;
    pendingAuthAction.current = null;
    setAuthModalOpen(false);
    afterLogin?.();
  };

  const handleAuthModalClose = () => {
    pendingAuthAction.current = null;
    setAuthModalOpen(false);
  };

  const handleLogout = async () => {
    setLogoutError("");
    try {
      await logout();
      clearCart();
      setAccountMenuOpen(false);
      navigate("/");
    } catch (requestError) {
      setLogoutError(
        requestError.response?.data?.message || "Unable to log out. Please try again.",
      );
    }
  };

  return (
    <>
      <header className={`${baseClasses} transition-all duration-300`}>
        {/* Main Navbar */}
        <div className="mx-auto flex h-14 w-full max-w-[1400px] items-center justify-between gap-3 px-4 lg:gap-6 lg:px-12">
          {/* Logo */}
          <Link
            to="/"
            className="flex shrink-0 items-center gap-2 text-white transition-opacity hover:opacity-90"
          >
            <div className="flex size-8 items-center justify-center rounded-lg bg-white/20 backdrop-blur-sm">
              <HomeIcon size={18} strokeWidth={2} className="text-white" />
            </div>
            <span className="font-display text-base font-bold tracking-tight sm:text-lg">
              RentEase
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-5 lg:flex">
            {links.map((link) =>
              link.to ? (
                <NavLink
                  key={link.label}
                  to={link.to}
                  end={link.end}
                  className={({ isActive }) =>
                    `text-xs font-medium transition-all ${
                      isActive 
                        ? "text-white" 
                        : "text-white/80 hover:text-white"
                    }`
                  }
                >
                  {link.label}
                </NavLink>
              ) : (
                <a
                  key={link.label}
                  href={link.href}
                  className="text-xs font-medium text-white/80 transition-all hover:text-white"
                >
                  {link.label}
                </a>
              )
            )}
          </nav>

          {/* Desktop Search Box */}
          <form onSubmit={handleSearch} className="hidden flex-1 max-w-md lg:flex">
            <div className="relative w-full">
              <Search
                size={16}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-white/60"
              />
              <input
                type="text"
                placeholder="Search furniture, appliances..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-9 w-full rounded-lg border border-white/20 bg-white/10 pl-9 pr-4 text-xs text-white placeholder:text-white/60 backdrop-blur-sm transition-all focus:border-white/40 focus:bg-white/15 focus:outline-none focus:ring-2 focus:ring-white/20"
              />
            </div>
          </form>

          {/* Right Actions */}
          <div className="flex shrink-0 items-center gap-2">
            {/* Cart */}
            <Link
              to="/cart"
              aria-label={`Cart with ${cartCount} items`}
              className="relative flex size-9 items-center justify-center rounded-lg transition-all hover:bg-white/10"
            >
              <ShoppingCart size={18} strokeWidth={1.5} />
              {cartCount > 0 && (
                <span className="absolute -right-1 -top-1 flex size-4 items-center justify-center rounded-full bg-white text-[10px] font-bold text-primary">
                  {cartCount}
                </span>
              )}
            </Link>

            {/* Login/Account Button - Always visible on mobile */}
            {user ? (
              <div ref={accountMenuRef} className="relative">
                <button
                  type="button"
                  aria-label="Account menu"
                  aria-haspopup="menu"
                  aria-expanded={accountMenuOpen}
                  onClick={() => setAccountMenuOpen((open) => !open)}
                  className="flex h-9 items-center justify-center gap-2 rounded-lg px-2 transition-all hover:bg-white/10 lg:px-3"
                >
                  <User size={18} strokeWidth={1.5} />
                  <span className="hidden max-w-36 truncate text-xs font-medium lg:inline">
                    {user.name || "Account"}
                  </span>
                  <ChevronDown
                    size={14}
                    className={`transition-transform ${
                      accountMenuOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {accountMenuOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 top-full z-[60] mt-2 w-48 rounded-lg border border-line bg-white p-1.5 text-ink shadow-lg"
                  >
                    <Link
                      to="/my-rentals"
                      role="menuitem"
                      onClick={() => setAccountMenuOpen(false)}
                      className="block rounded-md px-3 py-2 text-sm hover:bg-sage/20"
                    >
                      My Rentals
                    </Link>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm text-red-700 hover:bg-red-50"
                    >
                      <LogOut size={15} />
                      Log out
                    </button>
                    {logoutError && (
                      <p role="alert" className="px-3 py-2 text-xs text-red-700">
                        {logoutError}
                      </p>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={() => openAuthModal("login")}
                className="flex size-9 items-center justify-center rounded-lg bg-white/10 transition-all hover:bg-white/20 lg:w-auto lg:gap-1.5 lg:bg-white lg:px-3 lg:py-1.5 lg:text-primary lg:hover:bg-white/90"
              >
                <LogIn size={16} strokeWidth={2} />
                <span className="hidden text-xs font-semibold lg:inline">Login</span>
              </button>
            )}

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="flex size-9 items-center justify-center rounded-lg transition-all hover:bg-white/10 lg:hidden"
              aria-label="Menu"
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile Menu Dropdown */}
        {mobileMenuOpen && (
          <div className="border-t border-white/10 bg-white/5 lg:hidden">
            {/* Mobile Search */}
            <div className="px-4 py-3">
              <form onSubmit={handleSearch}>
                <div className="relative">
                  <Search
                    size={14}
                    className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-white/60"
                  />
                  <input
                    type="text"
                    placeholder="Search..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="h-9 w-full rounded-lg border border-white/20 bg-white/10 pl-8 pr-3 text-xs text-white placeholder:text-white/60 backdrop-blur-sm transition-all focus:border-white/40 focus:bg-white/15 focus:outline-none"
                  />
                </div>
              </form>
            </div>

            {/* Mobile Navigation Links */}
            <nav className="border-t border-white/10 px-4 py-2">
              {links.map((link) =>
                link.to ? (
                  <NavLink
                    key={link.label}
                    to={link.to}
                    end={link.end}
                    onClick={() => setMobileMenuOpen(false)}
                    className={({ isActive }) =>
                      `block py-2.5 text-sm font-medium transition-all ${
                        isActive ? "text-white" : "text-white/80"
                      }`
                    }
                  >
                    {link.label}
                  </NavLink>
                ) : (
                  <a
                    key={link.label}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="block py-2.5 text-sm font-medium text-white/80"
                  >
                    {link.label}
                  </a>
                )
              )}
            </nav>
          </div>
        )}
      </header>

      {/* Auth Modal */}
      <AuthModal
        key={authMode}
        isOpen={authModalOpen}
        onClose={handleAuthModalClose}
        onLoginSuccess={handleLoginSuccess}
        initialMode={authMode}
      />
    </>
  );
}
