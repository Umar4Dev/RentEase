
import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { Home as HomeIcon, Search, Heart, User, ShoppingCart } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const links = [
  { to: "/", label: "Home", end: true },
  { to: "/shop", label: "Explore" },
  { to: "/shop?category=furniture", label: "Furniture" },
  { to: "/shop?category=appliances", label: "Appliances" },
  { href: "/#packages", label: "Packages" },
  { href: "/#how-it-works", label: "How It Works" },
];

export default function UserNavbar({ cartCount = 0, overlay = false }) {
  const [searchOpen, setSearchOpen] = useState(false);
  const { user } = useAuth();

  const baseClasses = overlay
    ? "fixed top-0 left-0 right-0 z-50 bg-primary/95 backdrop-blur-sm text-white"
    : "sticky top-0 z-50 bg-primary text-white shadow-sm";

  return (
    <header className={`${baseClasses} transition-colors duration-300`}>
      <div className="mx-auto flex h-16 max-w-[1400px] items-center justify-between px-6 lg:px-12">
        {/* Logo */}
        <Link
          to="/"
          className="flex items-center gap-2 text-white transition-opacity hover:opacity-80"
        >
          <div className="flex size-8 items-center justify-center rounded bg-white/20">
            <HomeIcon size={18} strokeWidth={2} className="text-white" />
          </div>
          <span className="font-display text-xl font-semibold tracking-tight">
            RentEase
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-8 lg:flex">
          {links.map((link) =>
            link.to ? (
              <NavLink
                key={link.label}
                to={link.to}
                end={link.end}
                className={({ isActive }) =>
                  `text-sm font-medium transition-opacity ${
                    isActive ? "opacity-100" : "opacity-80 hover:opacity-100"
                  }`
                }
              >
                {link.label}
              </NavLink>
            ) : (
              <a
                key={link.label}
                href={link.href}
                className="text-sm font-medium opacity-80 transition-opacity hover:opacity-100"
              >
                {link.label}
              </a>
            )
          )}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-3 lg:gap-4">
          {/* Search Icon */}
          <button
            type="button"
            aria-label="Search"
            onClick={() => setSearchOpen(!searchOpen)}
            className="flex size-9 items-center justify-center rounded-full transition-colors hover:bg-white/10"
          >
            <Search size={20} strokeWidth={1.5} />
          </button>

          {/* Wishlist */}
          <Link
            to="/wishlist"
            aria-label="Wishlist"
            className="flex size-9 items-center justify-center rounded-full transition-colors hover:bg-white/10"
          >
            <Heart size={20} strokeWidth={1.5} />
          </Link>

          {/* Account */}
          <Link
            to={user ? "/my-rentals" : "/login"}
            aria-label="Account"
            className="flex size-9 items-center justify-center rounded-full transition-colors hover:bg-white/10"
          >
            <User size={20} strokeWidth={1.5} />
          </Link>

          {/* Cart */}
          <Link
            to="/cart"
            aria-label={`Cart with ${cartCount} items`}
            className="relative flex size-9 items-center justify-center rounded-full transition-colors hover:bg-white/10"
          >
            <ShoppingCart size={20} strokeWidth={1.5} />
            {cartCount > 0 && (
              <span className="absolute -right-1 -top-1 flex size-5 items-center justify-center rounded-full bg-white text-xs font-semibold text-primary">
                {cartCount}
              </span>
            )}
          </Link>
        </div>
      </div>

      {/* Search Bar Dropdown */}
      {searchOpen && (
        <div className="border-t border-white/10 bg-primary/90 px-6 py-4 lg:px-12">
          <div className="mx-auto max-w-2xl">
            <div className="relative">
              <Search
                size={18}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-white/60"
              />
              <input
                type="text"
                placeholder="Search furniture, appliances..."
                autoFocus
                className="h-12 w-full rounded-lg border border-white/20 bg-white/10 pl-11 pr-4 text-sm text-white placeholder:text-white/60 focus:border-white/40 focus:outline-none focus:ring-2 focus:ring-white/20"
              />
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
