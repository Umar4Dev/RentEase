import { NavLink } from "react-router-dom";
import { Home } from "lucide-react";

export default function Sidebar({ items }) {
  return (
    <aside className="flex h-screen max-h-screen w-60 shrink-0 flex-col justify-between overflow-y-auto border-r border-[#e8e6e0] bg-white px-3 py-3">
      <div className="flex flex-col gap-5">
        <div className="flex items-center gap-2 px-1.5 py-1">
          <Home size={20} strokeWidth={1.75} className="shrink-0 text-[#1f2328]" />
          <span className="font-display text-lg font-semibold text-[#1f2328]">RentEase</span>
        </div>

        <nav className="flex flex-col gap-0.5">
          {items.map(({ label, to, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  isActive ? "bg-[#526b45] text-white" : "text-[#1f2328] hover:bg-[#f8f7f4]"
                }`
              }
            >
              <Icon size={16} strokeWidth={1.75} className="shrink-0" />
              {label}
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="border-t border-[#e8e6e0] px-1.5 pt-3 text-[11px] text-[#5b5f64]">
        Mumbai • Pune • Bengaluru
      </div>
    </aside>
  );
}
