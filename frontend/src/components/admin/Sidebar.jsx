import { NavLink } from "react-router-dom";
import { Home } from "lucide-react";

export default function Sidebar({ items }) {
  return (
    <aside className="flex h-screen max-h-screen w-60 shrink-0 flex-col justify-between overflow-y-auto border-r border-line bg-gradient-to-b from-white to-sage/20 px-3 py-4">
      <div className="flex flex-col gap-6">
        <div className="flex items-center gap-2.5 rounded-lg bg-primary px-3 py-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/90">
            <Home size={18} strokeWidth={2} className="text-primary" />
          </div>
          <div className="flex flex-col">
            <span className="font-display text-base font-semibold leading-tight text-white">RentEase</span>
            <span className="text-[10px] font-medium text-white/80">Admin Portal</span>
          </div>
        </div>

        <nav className="flex flex-col gap-1">
          {items.map(({ label, to, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-all ${
                  isActive 
                    ? "bg-primary text-white shadow-sm" 
                    : "text-ink hover:bg-sage/50 hover:text-primary"
                }`
              }
            >
              <Icon size={17} strokeWidth={2} className="shrink-0" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="space-y-3">
        <div className="rounded-lg border border-line bg-white p-3">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">Service Areas</p>
          <p className="mt-1 text-xs font-medium text-ink">Mumbai • Pune • Bengaluru</p>
        </div>
        <div className="border-t border-line pt-3 text-center text-[10px] text-muted">
          © 2024 RentEase
        </div>
      </div>
    </aside>
  );
}
