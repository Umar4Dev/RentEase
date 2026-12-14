const legacyRoleMap = {
  customer: "user",
  super_admin: "admin",
};

const allowedRoles = ["user", "vendor", "admin"];

const normalizeRole = (role) => {
  if (typeof role !== "string") return null;
  const normalizedRole = legacyRoleMap[role] ?? role;
  return allowedRoles.includes(normalizedRole) ? normalizedRole : null;
};

export const getUserRoles = (user) => {
  const storedRoles = Array.isArray(user?.roles) ? user.roles : [];
  const sourceRoles = storedRoles.length ? storedRoles : [user?.role];

  return [...new Set(sourceRoles.map(normalizeRole).filter(Boolean))];
};

export const getPrimaryRole = (user) => {
  const roles = getUserRoles(user);
  if (roles.includes("admin")) return "admin";
  if (roles.includes("vendor")) return "vendor";
  return "user";
};

export const hasRole = (user, role) => {
  const normalizedRole = normalizeRole(role);
  return normalizedRole !== null && getUserRoles(user).includes(normalizedRole);
};
