const legacyRoles = {
  user: ["customer"],
  customer: ["customer"],
  vendor: ["customer", "vendor"],
  admin: ["admin"],
};

export const getUserRoles = (user) => {
  const roles = Array.isArray(user?.roles) ? user.roles.filter(Boolean) : [];
  const resolvedRoles = roles.length ? roles : (legacyRoles[user?.role] ?? []);
  // Normalize records created by the previous elevated-role setup.
  return [
    ...new Set(
      resolvedRoles.map((role) => (role === "super_admin" ? "admin" : role)),
    ),
  ];
};

export const hasRole = (user, role) => getUserRoles(user).includes(role);
