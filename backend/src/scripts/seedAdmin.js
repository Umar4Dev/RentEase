import "dotenv/config";
import dns from "node:dns";

dns.setServers(["8.8.8.8", "8.8.4.4"]);

import mongoose from "mongoose";
import connectDB from "../config/db.js";
import User from "../models/User.js";
import { getUserRoles } from "../utils/userRoles.js";



const run = async () => {
  const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (!ADMIN_EMAIL) {
    throw new Error("Set ADMIN_EMAIL before seeding");
  }

  await connectDB();
  const email = ADMIN_EMAIL.trim().toLowerCase();
  let user = await User.findOne({ email }).select("+role");

  if (user) {
    user.roles = [...new Set([...getUserRoles(user), "admin"])];
    user.role = "admin";
    user.status = "active";
    await user.save();
  } else {
    if (!ADMIN_NAME || !ADMIN_PASSWORD) {
      throw new Error(
        "Set ADMIN_NAME and ADMIN_PASSWORD when creating a new Admin account",
      );
    }
    if (ADMIN_PASSWORD.length < 8) {
      throw new Error("ADMIN_PASSWORD must be at least 8 characters");
    }
    user = await User.create({
      name: ADMIN_NAME.trim(),
      email,
      password: ADMIN_PASSWORD,
      roles: ["admin"],
      role: "admin",
      status: "active",
    });
  }

  console.log(`Admin is ready for ${user.email}`);
};

run()
  .catch((error) => {
    console.error(`Unable to seed Admin: ${error.message}`);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
