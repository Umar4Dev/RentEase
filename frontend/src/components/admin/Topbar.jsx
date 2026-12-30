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
    <header className="z-20 flex shrink-0 items-center justify-between gap-4 border-b border-line bg-white px-4 py-3 sm:px-6">
      <div className="min-w-0 flex-1">
        <h1 className="truncate text-lg font-semibold text-ink">
          {title}
        </h1>
      </div>
      <div className="flex shrink-0 items-center gap-3">
        <div className="flex min-w-0 items-center gap-2.5 rounded-lg border border-line bg-sage/30 px-3 py-2">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-white">
            {getInitials(name) || "A"}
          </div>
          <div className="hidden min-w-0 sm:block">
            <div className="flex items-center gap-2">
              <span className="max-w-40 truncate text-sm font-semibold text-ink">
                {name}
              </span>
              {role && (
                <span className="rounded-full bg-primary px-2 py-0.5 text-[10px] font-medium text-white">
                  {role}
                </span>
              )}
            </div>
            <span className="block max-w-48 truncate text-xs text-muted">
              {user?.email || "Not signed in"}
            </span>
          </div>
        </div>

        {user && (
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex h-9 shrink-0 items-center gap-2 rounded-lg bg-primary px-3 text-sm font-medium text-white transition-colors hover:bg-primary-hover"
          >
            <LogOut size={15} />
            <span className="hidden sm:inline">Logout</span>
          </button>
        )}
      </div>
    </header>
  );
}
