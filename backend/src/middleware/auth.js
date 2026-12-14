import jwt from "jsonwebtoken";
import User from "../models/User.js";
import RefreshSession from "../models/RefreshSession.js";

export const protect = async (req, res, next) => {
  const header = req.headers.authorization;

  if (!header || !header.startsWith("Bearer ")) {
    return res
      .status(401)
      .json({ success: false, message: "Not authorized, no token" });
  }

  let decoded;
  try {
    decoded = jwt.verify(header.slice("Bearer ".length), process.env.JWT_SECRET);
  } catch (error) {
    return res
      .status(401)
      .json({ success: false, message: "Invalid or expired token" });
  }

  if (!decoded.id || !decoded.sid) {
    return res
      .status(401)
      .json({ success: false, message: "Invalid or expired token" });
  }

  const session = await RefreshSession.findOne({
    _id: decoded.sid,
    user: decoded.id,
    revokedAt: null,
    expiresAt: { $gt: new Date() },
  });
  if (!session) {
    return res
      .status(401)
      .json({ success: false, message: "Session is no longer active" });
  }

  const user = await User.findById(decoded.id);
  if (!user) {
    return res
      .status(401)
      .json({ success: false, message: "User no longer exists" });
  }
  if (user.status === "suspended") {
    return res
      .status(403)
      .json({ success: false, message: "This account is suspended" });
  }
  if (!user.emailVerified) {
    return res
      .status(403)
      .json({ success: false, message: "Please verify your email to continue" });
  }

  req.user = user;
  next();
};
