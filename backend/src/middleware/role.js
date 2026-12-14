import { getUserRoles } from "../utils/userRoles.js";

export const authorize = (...roles) => (req, res, next) => {
  const userRoles = getUserRoles(req.user);
  if (!roles.some((role) => userRoles.includes(role))) {
    return res.status(403).json({
      success: false,
      message: "You do not have permission to access this route",
    });
  }
  next();
};