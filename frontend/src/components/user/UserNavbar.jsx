import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ChevronDown, LogOut, Menu, Package, Search, ShoppingCart, UserRound, Wrench, X } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";
import { AUTH_REQUIRED_EVENT } from "../../utils/authPrompt";
import AuthModal from "./AuthModal";

const links = [
  { to: "/", label: "Home" },
  { to: "/shop", label: "Shop" },
  { to: "/shop?category=furniture", label: "Furniture" },
  { to: "/shop?category=appliances", label: "Appliances" },
  { to: "/#how-it-works", label: "How It Works", anchor: true },
];

const iconButton =
  "relative flex size-10 items-center justify-center rounded-full text-ink transition-colors hover:bg-sage";
const outlineButton =
  "h-10 rounded-full border border-line px-5 text-sm font-semibold text-ink hover:bg-sage";
const solidButton =
  "h-10 rounded-full bg-primary px-5 text-sm font-semibold text-white hover:bg-primary-hover";
const menuItem =
  "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm text-ink hover:bg-sage";

export default function UserNavbar() {
  const [searchQuery, setSearchQuery] = useState("");
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState("login");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [logoutError, setLogoutError] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const accountMenuRef = useRef(null);

  const { user, logout } = useAuth();
  const { count: cartCount } = useCart();
  const navigate = useNavigate();
  const { pathname, search, hash } = useLocation();

  useEffect(() => {
    const handleAuthRequired = () => {
      setAuthMode("login");
      setAuthModalOpen(true);
      setMobileMenuOpen(false);
    };

    window.addEventListener(AUTH_REQUIRED_EVENT, handleAuthRequired);
    return () => window.removeEventListener(AUTH_REQUIRED_EVENT, handleAuthRequired);
  }, []);

  useEffect(() => {
    const closeAccountMenu = (event) => {
      if (!accountMenuRef.current?.contains(event.target)) setAccountMenuOpen(false);
    };

    document.addEventListener("mousedown", closeAccountMenu);
    return () => document.removeEventListener("mousedown", closeAccountMenu);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isActive = (to) => {
    const category = new URLSearchParams(search).get("category");
    if (to === "/") return pathname === "/" && !hash;
    if (to === "/#how-it-works") return pathname === "/" && hash === "#how-it-works";
    if (to === "/shop") {
      return pathname === "/shop" && !["furniture", "appliances"].includes(category);
    }
    return pathname === "/shop" && to.endsWith(`=${category}`);
  };

  const renderLinks = (extraClass) =>
    links.map(({ to, label, anchor }) => {
      const Tag = anchor ? "a" : Link;
      const active = isActive(to);

      return (
        <Tag
          key={label}
          {...(anchor ? { href: to } : { to })}
          onClick={() => setMobileMenuOpen(false)}
          aria-current={active ? "page" : undefined}
          className={`whitespace-nowrap rounded-full px-3.5 py-2 text-sm font-medium transition-colors ${extraClass} ${active ? "bg-primary/15 text-ink" : "text-muted hover:bg-sage hover:text-ink"
            }`}
        >
          {label}
        </Tag>
      );
    });

  const handleSearch = (event) => {
    event.preventDefault();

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

  const handleLogout = async () => {
    setLogoutError("");

    try {
      await logout();
      toast.success("Logged out successfully");
      setAccountMenuOpen(false);
      navigate("/");
    } catch (requestError) {
      const errorMsg = requestError.response?.data?.message || "Unable to log out. Please try again.";
      toast.error(errorMsg);
      setLogoutError(errorMsg);
    }
  };

  const searchForm = (
    <form onSubmit={handleSearch} role="search" className="relative w-full">
      <Search size={16} aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
      <input
        type="search"
        aria-label="Search products"
        placeholder="Search products..."
        value={searchQuery}
        onChange={(event) => setSearchQuery(event.target.value)}
        className="h-10 w-full rounded-full border border-line bg-surface pl-10 pr-4 text-sm text-ink outline-none placeholder:text-muted focus:border-primary focus:ring-2 focus:ring-primary/20"
      />
    </form>
  );

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 border-b border-line bg-canvas transition-shadow ${scrolled ? "shadow-[0_6px_20px_rgba(44,24,16,0.08)]" : ""
          }`}
      >
        <div className="mx-auto flex h-[72px] max-w-[1400px] items-center justify-between gap-4 px-4 lg:px-8">
          <Link to="/" className="shrink-0 font-display text-2xl font-bold tracking-tight text-ink">
            RentEase<span className="text-primary">.</span>
          </Link>

          <nav aria-label="Main" className="hidden items-center gap-1 xl:flex">
            {renderLinks("")}
          </nav>

          <div className="hidden max-w-[260px] flex-1 md:flex">{searchForm}</div>

          <div className="flex shrink-0 items-center gap-1.5">
            <Link to="/cart" aria-label={`Cart with ${cartCount} items`} className={iconButton}>
              <ShoppingCart size={20} strokeWidth={1.8} />
              {cartCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex size-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-white ring-2 ring-canvas">
                  {cartCount}
                </span>
              )}
            </Link>

            {user ? (
              <div ref={accountMenuRef} className="relative">
                <button
                  type="button"
                  aria-label="Account menu"
                  aria-expanded={accountMenuOpen}
                  onClick={() => setAccountMenuOpen((open) => !open)}
                  className="flex h-10 items-center gap-2 rounded-full px-3 text-ink hover:bg-sage"
                >
                  <UserRound size={19} strokeWidth={1.8} />
                  <span className="hidden max-w-28 truncate text-sm font-medium sm:inline">
                    {user.name || "Account"}
                  </span>
                  <ChevronDown size={15} className={accountMenuOpen ? "rotate-180" : ""} />
                </button>

                {accountMenuOpen && (
                  <div className="absolute right-0 top-full mt-3 w-60 rounded-2xl border border-line bg-surface p-2 shadow-xl">
                    <p className="truncate border-b border-line px-3 pb-2 pt-1 text-xs text-muted">
                      {user.email}
                    </p>
                    <Link to="/my-rentals" onClick={() => setAccountMenuOpen(false)} className={`${menuItem} mt-2`}>
                      <Package size={17} />
                      My Rentals
                    </Link>
                    <Link to="/my-rentals" onClick={() => setAccountMenuOpen(false)} className={menuItem}>
                      <Wrench size={17} />
                      Request maintenance
                    </Link>
                    <button type="button" onClick={handleLogout} className={menuItem}>
                      <LogOut size={17} />
                      Logout
                    </button>
                    {logoutError && (
                      <p role="alert" className="px-3 py-2 text-xs text-red-600">{logoutError}</p>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <div className="hidden items-center gap-2 md:flex">
                <button type="button" onClick={() => openAuthModal("login")} className={outlineButton}>
                  Login
                </button>
                <button type="button" onClick={() => openAuthModal("register")} className={solidButton}>
                  Sign Up
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen((open) => !open)}
              className={`${iconButton} xl:hidden`}
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="max-h-[calc(100vh-72px)] overflow-y-auto border-t border-line bg-canvas px-4 py-4 shadow-lg xl:hidden">
            <div className="md:hidden">{searchForm}</div>
            <nav aria-label="Mobile" className="mt-3 flex flex-col gap-1 md:mt-0">
              {renderLinks("block")}
            </nav>
            {!user && (
              <div className="mt-4 grid grid-cols-2 gap-3 md:hidden">
                <button type="button" onClick={() => openAuthModal("login")} className={outlineButton}>
                  Login
                </button>
                <button type="button" onClick={() => openAuthModal("register")} className={solidButton}>
                  Sign Up
                </button>
              </div>
            )}
          </div>
        )}
      </header>

      <AuthModal
        key={authMode}
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onLoginSuccess={() => setAuthModalOpen(false)}
        initialMode={authMode}
      />
    </>
  );
}