import User from "../models/User.js";
import VendorApplication from "../models/VendorApplication.js";
import AuditLog from "../models/AuditLog.js";
import { getUserRoles } from "../utils/userRoles.js";

export const getUsers = async (req, res) => {
  const users = await User.find()
    .select("name email roles role status phone createdAt")
    .sort("-createdAt")
    .limit(200)
    .lean();

  const safeUsers = users.map((user) => {
    const roles = getUserRoles(user);
    return {
      id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      status: user.status || "active",
      roles,
      role: roles.includes("admin")
        ? "admin"
        : roles.includes("vendor")
          ? "vendor"
          : "user",
      createdAt: user.createdAt,
    };
  });

  res.json({ success: true, count: safeUsers.length, users: safeUsers });
};

export const updateUserStatus = async (req, res) => {
  const { status } = req.body || {};
  if (!["active", "suspended"].includes(status)) {
    return res.status(400).json({
      success: false,
      message: "Status must be active or suspended",
    });
  }

  const user = await User.findById(req.params.id);
  if (!user) {
    return res.status(404).json({ success: false, message: "User not found" });
  }

  const roles = getUserRoles(user);
  if (user._id.toString() === req.user._id.toString()) {
    return res.status(403).json({
      success: false,
      message: "You cannot change your own account status",
    });
  }

  const previousStatus = user.status || "active";
  user.status = status;
  user.roles = roles;
  user.role = roles.includes("admin")
    ? "admin"
    : roles.includes("vendor")
      ? "vendor"
      : "user";
  await user.save();
  if (previousStatus !== status) {
    await AuditLog.create({
      actor: req.user._id,
      target: user._id,
      action: "user.status.changed",
      before: { status: previousStatus },
      after: { status },
    });
  }
  const updatedRoles = getUserRoles(user);
  res.json({
    success: true,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      status: user.status,
      roles: updatedRoles,
      role: updatedRoles.includes("admin")
        ? "admin"
        : updatedRoles.includes("vendor")
          ? "vendor"
          : "user",
    },
  });
};

export const updateUserRoles = async (req, res) => {
  const { roles } = req.body || {};
  const allowedRoles = ["user", "vendor", "admin"];
  if (
    !Array.isArray(roles) ||
    roles.length === 0 ||
    roles.some((role) => !allowedRoles.includes(role))
  ) {
    return res.status(400).json({
      success: false,
      message: "Choose one or more valid roles: user, vendor or admin",
    });
  }

  const user = await User.findById(req.params.id);
  if (!user) {
    return res.status(404).json({ success: false, message: "User not found" });
  }

  if (user._id.toString() === req.user._id.toString()) {
    return res.status(403).json({
      success: false,
      message: "You cannot change your own roles",
    });
  }

  const previousRoles = [...getUserRoles(user)].sort();
  const nextRoles = [...new Set(roles)];
  if (nextRoles.includes("vendor")) {
    const approvedApplication = await VendorApplication.findOne({
      user: user._id,
      status: "approved",
    });
    if (!approvedApplication) {
      return res.status(409).json({
        success: false,
        message: "Approve a Vendor application before granting Vendor access",
      });
    }
    if (!nextRoles.includes("user")) nextRoles.push("user");
  }

  user.roles = nextRoles;
  user.role = nextRoles.includes("admin")
    ? "admin"
    : nextRoles.includes("vendor")
      ? "vendor"
      : "user";
  await user.save();
  const updatedRoles = [...getUserRoles(user)].sort();
  if (JSON.stringify(previousRoles) !== JSON.stringify(updatedRoles)) {
    await AuditLog.create({
      actor: req.user._id,
      target: user._id,
      action: "user.roles.changed",
      before: { roles: previousRoles },
      after: { roles: updatedRoles },
    });
  }

  res.json({
    success: true,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      roles: getUserRoles(user),
      role: user.role,
    },
  });
};
