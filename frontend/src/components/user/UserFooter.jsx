import { Link } from "react-router-dom";
import { Home } from "lucide-react";

const linkCls = "text-sm leading-[22px] text-line transition-colors hover:text-white";

function Logo() {
  return (
    <div className="flex items-center gap-2 text-white">
      <Home size={24} strokeWidth={1.5} className="size-[22px] md:size-6" />
      <span className="font-display text-xl font-semibold">RentEase</span>
    </div>
  );
}

export default function UserFooter() {
  return (
    <footer className="mt-6 bg-ink md:mt-12">
      {/* Mobile: compact */}
      <div className="flex flex-col gap-4 p-6 md:hidden">
        <Logo />
        <p className="text-xs leading-[18px] text-line">
          Mumbai • Pune • Bengaluru • support@rentease.in
        </p>
        <p className="border-t border-muted/30 pt-2 text-xs leading-[18px] text-line">
          © 2026 RentEase. All rights reserved.
        </p>
      </div>

      {/* Desktop: columns */}
      <div className="hidden md:block">
        <div className="mx-auto grid max-w-[1280px] grid-cols-12 gap-8 px-6 py-12">
          <div className="col-span-5 flex flex-col gap-2">
            <Logo />
            <p className="max-w-sm text-sm leading-[22px] text-line">
              Monthly furniture and appliance rentals for students and working
              professionals in Mumbai, Pune, and Bengaluru.
            </p>
          </div>

          <div className="col-span-2 col-start-6 flex flex-col gap-2">
            <h3 className="text-sm font-medium text-white">Explore</h3>
            <Link to="/" className={linkCls}>Home</Link>
            <Link to="/shop" className={linkCls}>Shop</Link>
            <a href="/#how-it-works" className={linkCls}>How it works</a>
          </div>

          <div className="col-span-2 flex flex-col gap-2">
            <h3 className="text-sm font-medium text-white">Account</h3>
            <Link to="/my-rentals" className={linkCls}>My Rentals</Link>
            <Link to="/maintenance" className={linkCls}>Maintenance</Link>
            <Link to="/my-rentals" className={linkCls}>Rental history</Link>
          </div>

          <div className="col-span-3 flex flex-col gap-2">
            <h3 className="text-sm font-medium text-white">Contact</h3>
            <p className="text-sm leading-[22px] text-line">support@rentease.in</p>
            <p className="text-xs leading-[18px] text-line">Mumbai • Pune • Bengaluru</p>
          </div>
        </div>

        <div className="border-t border-muted/30">
          <div className="mx-auto flex max-w-[1280px] items-center justify-between px-6 py-4 text-xs leading-[18px] text-line">
            <span>© 2026 RentEase. All rights reserved.</span>
            <span>Pay on delivery • Refundable deposits</span>
          </div>
        </div>
      </div>
    </footer>
  );
}