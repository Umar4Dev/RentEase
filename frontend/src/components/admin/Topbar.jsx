import { LogOut } from "lucide-react";

function getInitials(name) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function formatRole(role) {
  if (!role) return "";
  return role.charAt(0).toUpperCase() + role.slice(1);
}

export default function Topbar({ title, user, roleLabel, onLogout }) {
  const name = user?.name || "Guest";
  const role = user ? formatRole(user.role || roleLabel) : "";

  return (
    <header className="z-20 flex shrink-0 items-center justify-between gap-4 border-b border-[#e8e6e0] bg-white px-4 py-3 sm:px-6">
      <h1 className="min-w-0 truncate text-sm font-semibold text-[#1f2328] sm:text-base">
        {title}
      </h1>
      <div className="flex shrink-0 items-center gap-3">
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#e7eadf] text-xs font-semibold text-[#414b32]">
            {getInitials(name) || "G"}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="max-w-40 truncate text-xs font-semibold text-[#1f2328] sm:max-w-56 sm:text-sm">
                {name}
              </span>
              {role && (
                <span className="rounded-full bg-[#e7eadf] px-2 py-0.5 text-[10px] font-medium text-[#414b32]">
                  {role}
                </span>
              )}
            </div>
            <span className="block max-w-48 truncate text-[11px] text-[#6b6f65] sm:max-w-64 sm:text-xs">
              {user?.email || "Not signed in"}
            </span>
          </div>
        </div>

        {user && (
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex h-9 shrink-0 items-center gap-2 rounded-lg border border-[#e8e6e0] px-2.5 text-xs font-medium text-[#414b32] transition-colors hover:bg-[#f8f7f4] sm:px-3 sm:text-sm"
          >
            <LogOut size={15} />
            <span>Log out</span>
          </button>
        )}
      </div>
    </header>
  );
}
