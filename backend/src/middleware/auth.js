import jwt from "jsonwebtoken";
import User from "../models/User.js";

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

  req.user = user;
  next();
};
