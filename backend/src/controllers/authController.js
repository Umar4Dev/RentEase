import jwt from "jsonwebtoken";
import User from "../models/User.js";
import RefreshSession from "../models/RefreshSession.js";
import { emailProvider } from "../services/emailProvider.js";
import {
  EMAIL_VERIFICATION_TTL_MS,
  PASSWORD_RESET_TTL_MS,
  REFRESH_SESSION_TTL_MS,
  clearRefreshCookie,
  createOpaqueToken,
  hashToken,
  readRefreshCookie,
  setRefreshCookie,
  signAccessToken,
} from "../utils/authTokens.js";
import { getPrimaryRole, getUserRoles } from "../utils/userRoles.js";

const userResponse = (user) => {
  const roles = getUserRoles(user);
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    roles,
    role: getPrimaryRole(user),
    phone: user.phone,
    status: user.status,
    emailVerified: Boolean(user.emailVerified),
  };
};

const clientUrl = () => process.env.CLIENT_URL || "http://localhost:5173";

const isAllowedRefreshOrigin = (req) => {
  const origin = req.headers.origin;
  return (
    process.env.NODE_ENV !== "production" ||
    !origin ||
    origin === new URL(clientUrl()).origin
  );
};

const createSession = async (user, res) => {
  const refreshToken = createOpaqueToken();
  const session = await RefreshSession.create({
    user: user._id,
    refreshTokenHash: hashToken(refreshToken),
    expiresAt: new Date(Date.now() + REFRESH_SESSION_TTL_MS),
  });
  setRefreshCookie(res, refreshToken);
  return { session, accessToken: signAccessToken(user, session) };
};

const isEmail = (email) =>
  typeof email === "string" &&
  email.length <= 254 &&
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

const sendEmailVerification = async (user) => {
  const token = createOpaqueToken();
  user.emailVerificationTokenHash = hashToken(token);
  user.emailVerificationExpiresAt = new Date(
    Date.now() + EMAIL_VERIFICATION_TTL_MS,
  );
  await user.save();

  const url = new URL("/verify-email", clientUrl());
  url.searchParams.set("token", token);
  await emailProvider.send({
    to: user.email,
    subject: "Verify your RentEase email",
    url: url.toString(),
  });
};

export const register = async (req, res) => {
  const { name, email, password, phone } = req.body || {};

  if (!name || !email || !password) {
    return res
      .status(400)
      .json({ success: false, message: "Name, email and password are required" });
  }

  if (
    typeof name !== "string" ||
    typeof email !== "string" ||
    typeof password !== "string"
  ) {
    return res.status(400).json({
      success: false,
      message: "Name, email and password must be text",
    });
  }

  const normalizedEmail = email.trim().toLowerCase();
  const cleanName = name.trim();
  if (!cleanName || cleanName.length > 100) {
    return res
      .status(400)
      .json({ success: false, message: "Name must be between 1 and 100 characters" });
  }
  if (!isEmail(normalizedEmail)) {
    return res
      .status(400)
      .json({ success: false, message: "Enter a valid email address" });
  }
  if (password.length < 6) {
    return res
      .status(400)
      .json({ success: false, message: "Password must be at least 6 characters" });
  }

  const exists = await User.findOne({ email: normalizedEmail });
  if (exists) {
    return res
      .status(409)
      .json({ success: false, message: "Email already registered" });
  }

  const user = await User.create({
    name: cleanName,
    email: normalizedEmail,
    password,
    phone,
    roles: ["user"],
    role: "user",
    status: "active",
    emailVerified: false,
  });

  await sendEmailVerification(user);
  res.status(201).json({
    success: true,
    token: null,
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
    return res
      .status(401)
      .json({ success: false, message: "Invalid email or password" });
  }
  if (user.status === "suspended") {
    return res
      .status(403)
      .json({ success: false, message: "This account is suspended" });
  }
  if (!user.emailVerified) {
    return res.status(403).json({
      success: false,
      code: "EMAIL_NOT_VERIFIED",
      message: "Please verify your email before logging in",
    });
  }

  const { accessToken } = await createSession(user, res);
  res.json({
    success: true,
    token: accessToken,
    user: userResponse(user),
  });
};

export const getMe = async (req, res) => {
  res.json({ success: true, user: userResponse(req.user) });
};

export const refresh = async (req, res) => {
  if (!isAllowedRefreshOrigin(req)) {
    return res
      .status(403)
      .json({ success: false, message: "Refresh request origin is not allowed" });
  }

  const refreshToken = readRefreshCookie(req);
  if (!refreshToken) {
    clearRefreshCookie(res);
    return res
      .status(401)
      .json({ success: false, message: "Refresh session is missing or expired" });
  }

  const now = new Date();
  const refreshTokenHash = hashToken(refreshToken);
  const session = await RefreshSession.findOne({
    refreshTokenHash,
    revokedAt: null,
    expiresAt: { $gt: now },
  });
  if (!session) {
    clearRefreshCookie(res);
    return res
      .status(401)
      .json({ success: false, message: "Refresh session is missing or expired" });
  }

  const user = await User.findById(session.user);
  if (!user || user.status === "suspended" || !user.emailVerified) {
    session.revokedAt = now;
    await session.save();
    clearRefreshCookie(res);
    return res.status(user ? 403 : 401).json({
      success: false,
      message:
        !user
          ? "This session is no longer valid"
          : user.status === "suspended"
            ? "This account is suspended"
            : "Please verify your email to continue",
    });
  }

  const nextRefreshToken = createOpaqueToken();
  const rotatedSession = await RefreshSession.findOneAndUpdate(
    {
      _id: session._id,
      refreshTokenHash,
      revokedAt: null,
      expiresAt: { $gt: now },
    },
    {
      $set: {
        refreshTokenHash: hashToken(nextRefreshToken),
        expiresAt: new Date(Date.now() + REFRESH_SESSION_TTL_MS),
      },
    },
    { new: true },
  );
  if (!rotatedSession) {
    clearRefreshCookie(res);
    return res
      .status(401)
      .json({ success: false, message: "Refresh session is missing or expired" });
  }

  setRefreshCookie(res, nextRefreshToken);
  res.json({
    success: true,
    token: signAccessToken(user, rotatedSession),
    user: userResponse(user),
  });
};

export const logout = async (req, res) => {
  const sessionIds = new Set();
  const authorization = req.headers.authorization;
  if (authorization?.startsWith("Bearer ")) {
    try {
      const decoded = jwt.verify(
        authorization.slice("Bearer ".length),
        process.env.JWT_SECRET,
        { ignoreExpiration: true },
      );
      if (decoded.sid) sessionIds.add(decoded.sid);
    } catch {
      // Logout remains idempotent when the access token is already invalid.
    }
  }

  const refreshToken = readRefreshCookie(req);
  if (refreshToken) {
    const session = await RefreshSession.findOne({
      refreshTokenHash: hashToken(refreshToken),
      revokedAt: null,
    }).select("_id");
    if (session) sessionIds.add(session._id.toString());
  }

  if (sessionIds.size) {
    await RefreshSession.updateMany(
      { _id: { $in: [...sessionIds] }, revokedAt: null },
      { $set: { revokedAt: new Date() } },
    );
  }

  clearRefreshCookie(res);
  res.json({ success: true, message: "Logged out" });
};

export const verifyEmail = async (req, res) => {
  const { token } = req.body || {};
  if (typeof token !== "string" || !token) {
    return res
      .status(400)
      .json({ success: false, message: "Verification token is required" });
  }

  const user = await User.findOne({
    emailVerificationTokenHash: hashToken(token),
    emailVerificationExpiresAt: { $gt: new Date() },
  }).select("+emailVerificationTokenHash +emailVerificationExpiresAt");
  if (!user) {
    return res.status(400).json({
      success: false,
      message: "Verification token is invalid or expired",
    });
  }

  user.emailVerified = true;
  user.emailVerificationTokenHash = undefined;
  user.emailVerificationExpiresAt = undefined;
  await user.save();
  res.json({ success: true, message: "Email verified. You can now log in." });
};

export const resendVerification = async (req, res) => {
  const { email } = req.body || {};
  if (!isEmail(email)) {
    return res
      .status(400)
      .json({ success: false, message: "Enter a valid email address" });
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() });
  if (user && !user.emailVerified) await sendEmailVerification(user);

  res.json({
    success: true,
    message: "If the account needs verification, a new email has been sent.",
  });
};

export const forgotPassword = async (req, res) => {
  const { email } = req.body || {};
  if (!isEmail(email)) {
    return res
      .status(400)
      .json({ success: false, message: "Enter a valid email address" });
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() });
  if (user) {
    const token = createOpaqueToken();
    user.passwordResetTokenHash = hashToken(token);
    user.passwordResetExpiresAt = new Date(Date.now() + PASSWORD_RESET_TTL_MS);
    await user.save();

    const url = new URL("/reset-password", clientUrl());
    url.searchParams.set("token", token);
    await emailProvider.send({
      to: user.email,
      subject: "Reset your RentEase password",
      url: url.toString(),
    });
  }

  res.json({
    success: true,
    message: "If the account exists, a password reset email has been sent.",
  });
};

export const resetPassword = async (req, res) => {
  const { token, password } = req.body || {};
  if (
    typeof token !== "string" ||
    !token ||
    typeof password !== "string" ||
    password.length < 6
  ) {
    return res.status(400).json({
      success: false,
      message: "A reset token and password of at least 6 characters are required",
    });
  }

  const user = await User.findOne({
    passwordResetTokenHash: hashToken(token),
    passwordResetExpiresAt: { $gt: new Date() },
  }).select("+passwordResetTokenHash +passwordResetExpiresAt");
  if (!user) {
    return res
      .status(400)
      .json({ success: false, message: "Password reset token is invalid or expired" });
  }

  await RefreshSession.updateMany(
    { user: user._id, revokedAt: null },
    { $set: { revokedAt: new Date() } },
  );
  user.password = password;
  user.passwordResetTokenHash = undefined;
  user.passwordResetExpiresAt = undefined;
  await user.save();

  clearRefreshCookie(res);
  res.json({ success: true, message: "Password reset successfully. Please log in." });
};
