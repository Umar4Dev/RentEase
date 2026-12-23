
import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  ChevronDown,
  Search,
  ShoppingBag,
  LogIn,
  LogOut,
  Menu,
  X,
  UserRound,
  Package,
  Receipt,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { AUTH_REQUIRED_EVENT } from "../../utils/authPrompt";
import AuthModal from "./AuthModal";
import { useCart } from "../../context/CartContext";

const links = [
  { to: "/", label: "Home", end: true },
  { to: "/shop", label: "Shop" },
  { to: "/shop?category=furniture", label: "Furniture" },
  { to: "/shop?category=appliances", label: "Appliances" },
  { href: "/#how-it-works", label: "How It Works" },
];

export default function UserNavbar() {
  const [searchQuery, setSearchQuery] = useState("");
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState("login");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [logoutError, setLogoutError] = useState("");
  const accountMenuRef = useRef(null);

  const { user, logout } = useAuth();
  const { count: cartCount, clearCart } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    const handleAuthRequired = () => {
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

  const handleSearch = (e) => {
    e.preventDefault();

    if (searchQuery.trim()) {
      navigate(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
      setMobileMenuOpen(false);
    }
  };

  const openAuthModal = (mode) => {
    setAuthMode(mode);
    setAuthModalOpen(true);
    setMobileMenuOpen(false);
  };

  const handleLoginSuccess = () => {
    setAuthModalOpen(false);
  };

  const handleAuthModalClose = () => {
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
        requestError.response?.data?.message ||
        "Unable to log out. Please try again."
      );
    }
  };

  const navClass = ({ isActive }) =>
    `relative py-2 text-sm font-medium transition-colors duration-200 ${isActive
      ? "text-primary after:absolute after:bottom-0 after:left-0 after:h-[2px] after:w-full after:rounded-full after:bg-primary"
      : "text-ink/75 hover:text-primary"
    }`;

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 border-b border-line bg-white shadow-[0_2px_12px_rgba(0,0,0,0.03)]">
        {/* Main Navbar */}
        <div className="mx-auto flex h-[72px] w-full max-w-[1400px] items-center justify-between gap-4 px-4 lg:px-8">

          {/* Logo */}
          <Link
            to="/"
            className="flex shrink-0 items-center text-ink transition-opacity hover:opacity-80"
          >
            <span className="font-display text-xl font-bold tracking-tight sm:text-2xl">
              RentEase<span className="text-primary">.</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-7 lg:flex">
            {links.map((link) =>
              link.to ? (
                <NavLink
                  key={link.label}
                  to={link.to}
                  end={link.end}
                  className={navClass}
                >
                  {link.label}
                </NavLink>
              ) : (
                <a
                  key={link.label}
                  href={link.href}
                  className="py-2 text-sm font-medium text-ink/75 transition-colors hover:text-primary"
                >
                  {link.label}
                </a>
              )
            )}
          </nav>

          {/* Desktop Search Box */}
          <form
            onSubmit={handleSearch}
            className="hidden max-w-[250px] flex-1 lg:flex"
          >
            <div className="relative w-full">
              <Search
                size={17}
                strokeWidth={1.8}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
              />
              <input
                type="text"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-10 w-full rounded-lg border border-line bg-canvas pl-10 pr-4 text-sm text-ink placeholder:text-muted outline-none transition-all focus:border-primary focus:bg-white focus:ring-2 focus:ring-primary/10"
              />
            </div>
          </form>

          {/* Right Actions */}
          <div className="flex shrink-0 items-center gap-1.5">

            {/* Shopping Bag */}
            <Link
              to="/cart"
              aria-label={`Shopping bag with ${cartCount} items`}
              className="relative flex size-10 items-center justify-center rounded-lg text-ink transition-colors hover:bg-sage"
            >
              <ShoppingBag size={20} strokeWidth={1.8} />

              {cartCount > 0 && (
                <span className="absolute -right-1 -top-1 flex size-5 items-center justify-center rounded-full bg-primary text-[10px] font-semibold text-white ring-2 ring-white">
                  {cartCount}
                </span>
              )}
            </Link>

            {/* User Profile / Login */}
            {user ? (
              <div ref={accountMenuRef} className="relative">
                <button
                  type="button"
                  aria-label="Account menu"
                  aria-haspopup="menu"
                  aria-expanded={accountMenuOpen}
                  onClick={() => setAccountMenuOpen((open) => !open)}
                  className="flex h-10 items-center gap-2 rounded-lg px-3 text-ink transition-colors hover:bg-sage"
                >
                  <UserRound size={19} strokeWidth={1.8} />

                  <span className="hidden max-w-32 truncate text-sm font-medium lg:inline">
                    {user.name || "Account"}
                  </span>

                  <ChevronDown
                    size={15}
                    className={`hidden transition-transform duration-200 lg:block ${accountMenuOpen ? "rotate-180" : ""
                      }`}
                  />
                </button>

                {/* Account Dropdown Menu */}
                {accountMenuOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 top-full z-[60] mt-3 w-60 overflow-hidden rounded-xl border border-line bg-white py-2 text-ink shadow-xl"
                  >
                    {/* User Information */}
                    <div className="border-b border-line px-4 py-3">
                      <p className="truncate text-sm font-semibold">
                        {user.name || "Account"}
                      </p>
                      <p className="truncate text-xs text-muted">
                        {user.email}
                      </p>
                    </div>

                    {/* Account Links */}
                    <div className="p-2">
                      <Link
                        to="/my-rentals"
                        role="menuitem"
                        onClick={() => setAccountMenuOpen(false)}
                        className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-ink transition-colors hover:bg-sage"
                      >
                        <Package size={17} strokeWidth={1.8} />
                        My Rentals
                      </Link>

                      <Link
                        to="/my-rentals"
                        role="menuitem"
                        onClick={() => setAccountMenuOpen(false)}
                        className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-ink transition-colors hover:bg-sage"
                      >
                        <Receipt size={17} strokeWidth={1.8} />
                        My Orders
                      </Link>
                    </div>

                    {/* Logout */}
                    <div className="border-t border-line p-2">
                      <button
                        type="button"
                        role="menuitem"
                        onClick={handleLogout}
                        className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm text-red-600 transition-colors hover:bg-red-50"
                      >
                        <LogOut size={17} />
                        Logout
                      </button>

                      {logoutError && (
                        <p role="alert" className="px-3 py-2 text-xs text-red-600">
                          {logoutError}
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="hidden items-center gap-2 lg:flex">
                <button
                  type="button"
                  onClick={() => openAuthModal("login")}
                  className="flex h-10 items-center gap-2 rounded-lg px-4 text-sm font-medium text-ink transition-colors hover:bg-sage"
                >
                  <LogIn size={17} />
                  Login
                </button>

                <button
                  type="button"
                  onClick={() => openAuthModal("register")}
                  className="h-10 rounded-lg bg-primary px-5 text-sm font-semibold text-white transition-colors hover:bg-primary-hover"
                >
                  Sign Up
                </button>
              </div>
            )}

            {/* Mobile Login */}
            {!user && (
              <button
                type="button"
                onClick={() => openAuthModal("login")}
                className="flex size-10 items-center justify-center rounded-lg text-ink transition-colors hover:bg-sage lg:hidden"
                aria-label="Login"
              >
                <UserRound size={20} />
              </button>
            )}

            {/* Mobile Menu Button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((open) => !open)}
              className="flex size-10 items-center justify-center rounded-lg text-ink transition-colors hover:bg-sage lg:hidden"
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {/* Mobile Menu Dropdown */}
        {mobileMenuOpen && (
          <div className="absolute left-0 right-0 top-full border-t border-line bg-white shadow-lg lg:hidden">

            {/* Mobile Search */}
            <div className="border-b border-line px-4 py-3">
              <form onSubmit={handleSearch}>
                <div className="relative">
                  <Search
                    size={16}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
                  />
                  <input
                    type="text"
                    placeholder="Search products..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="h-10 w-full rounded-lg border border-line bg-canvas pl-9 pr-3 text-sm text-ink placeholder:text-muted outline-none focus:border-primary focus:ring-2 focus:ring-primary/10"
                  />
                </div>
              </form>
            </div>

            {/* Mobile Navigation Links */}
            <nav className="space-y-1 px-4 py-3">
              {links.map((link) =>
                link.to ? (
                  <NavLink
                    key={link.label}
                    to={link.to}
                    end={link.end}
                    onClick={() => setMobileMenuOpen(false)}
                    className={({ isActive }) =>
                      `block rounded-lg px-3 py-3 text-sm font-medium transition-colors ${isActive
                        ? "bg-sage text-primary"
                        : "text-ink hover:bg-canvas"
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
                    className="block rounded-lg px-3 py-3 text-sm font-medium text-ink transition-colors hover:bg-canvas"
                  >
                    {link.label}
                  </a>
                )
              )}
            </nav>

            {/* Mobile Login / Sign Up */}
            {!user && (
              <div className="flex gap-3 border-t border-line px-4 py-4">
                <button
                  type="button"
                  onClick={() => openAuthModal("login")}
                  className="flex h-11 flex-1 items-center justify-center gap-2 rounded-lg border border-line text-sm font-medium text-ink transition-colors hover:bg-canvas"
                >
                  <LogIn size={17} />
                  Login
                </button>

                <button
                  type="button"
                  onClick={() => openAuthModal("register")}
                  className="h-11 flex-1 rounded-lg bg-primary text-sm font-semibold text-white transition-colors hover:bg-primary-hover"
                >
                  Sign Up
                </button>
              </div>
            )}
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
