import { hasRole } from "../utils/userRoles.js";

export const authorize = (...roles) => (req, res, next) => {
  if (!roles.some((role) => hasRole(req.user, role))) {
    return res.status(403).json({
      success: false,
      message: "You do not have permission to access this route",
    });
  }
  next();
};