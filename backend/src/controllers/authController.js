import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { getUserRoles } from "../utils/userRoles.js";

const generateToken = (user) =>
  jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });

const userResponse = (user) => {
  const roles = getUserRoles(user);
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    roles,
    role: roles.includes("admin")
      ? "admin"
      : roles.includes("vendor")
        ? "vendor"
        : "user",
    phone: user.phone,
  };
};

export const register = async (req, res) => {
  const { name, email, password, phone } = req.body || {};

  if (!name || !email || !password) {
    return res
      .status(400)
      .json({ success: false, message: "Name, email and password are required" });
  }

  if (typeof name !== "string" || typeof email !== "string" || typeof password !== "string") {
    return res
      .status(400)
      .json({ success: false, message: "Name, email and password must be text" });
  }

  const normalizedEmail = email.trim().toLowerCase();
  const cleanName = name.trim();
  if (!cleanName || cleanName.length > 100) {
    return res
      .status(400)
      .json({ success: false, message: "Name must be between 1 and 100 characters" });
  }
  if (
    normalizedEmail.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)
  ) {
    return res.status(400).json({ success: false, message: "Enter a valid email address" });
  }

  const exists = await User.findOne({ email: normalizedEmail });
  if (exists) {
    return res.status(409).json({ success: false, message: "Email already registered" });
  }

  const user = await User.create({
    name: cleanName,
    email: normalizedEmail,
    password,
    phone,
    roles: ["customer"],
    role: "user",
  });

  res.status(201).json({
    success: true,
    token: generateToken(user),
    user: userResponse(user),
  });
};

export const login = async (req, res) => {
  const { email, password } = req.body || {};

  if (!email || !password) {
    return res
      .status(400)
      .json({ success: false, message: "Email and password are required" });
  }

  if (typeof email !== "string" || typeof password !== "string") {
    return res
      .status(400)
      .json({ success: false, message: "Email and password must be text" });
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() }).select(
    "+password",
  );

  if (!user || !(await user.matchPassword(password))) {
    return res.status(401).json({ success: false, message: "Invalid email or password" });
  }

  if (user.status === "suspended") {
    return res.status(403).json({ success: false, message: "This account is suspended" });
  }

  res.json({
    success: true,
    token: generateToken(user),
    user: userResponse(user),
  });
};

export const getMe = async (req, res) => {
  res.json({ success: true, user: userResponse(req.user) });
};