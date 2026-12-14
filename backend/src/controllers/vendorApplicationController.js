import VendorApplication from "../models/VendorApplication.js";
import User from "../models/User.js";
import { getUserRoles } from "../utils/userRoles.js";

export const applyToBecomeVendor = async (req, res) => {
  const { businessName, phone, city, message } = req.body || {};
  if (
    typeof businessName !== "string" ||
    !businessName.trim() ||
    typeof phone !== "string" ||
    !phone.trim() ||
    typeof city !== "string" ||
    !city.trim()
  ) {
    return res.status(400).json({
      success: false,
      message: "Business name, phone and city are required",
    });
  }

  const roles = getUserRoles(req.user);
  if (roles.includes("vendor")) {
    return res.status(409).json({
      success: false,
      message: "This account already has Vendor access",
    });
  }

  const pendingApplication = await VendorApplication.findOne({
    user: req.user._id,
    status: "pending",
  });
  if (pendingApplication) {
    return res.status(409).json({
      success: false,
      message: "You already have an application waiting for review",
    });
  }

  const application = await VendorApplication.create({
    user: req.user._id,
    businessName: businessName.trim(),
    phone: phone.trim(),
    city: city.trim(),
    message: typeof message === "string" ? message.trim() : "",
  });

  res.status(201).json({ success: true, application });
};

export const getMyVendorApplication = async (req, res) => {
  const application = await VendorApplication.findOne({
    user: req.user._id,
  }).sort("-createdAt");

  res.json({ success: true, application });
};

export const getVendorApplications = async (req, res) => {
  const allowedStatuses = ["pending", "approved", "rejected"];
  const filter = {};
  if (req.query.status) {
    if (!allowedStatuses.includes(req.query.status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be pending, approved or rejected",
      });
    }
    filter.status = req.query.status;
  }

  const applications = await VendorApplication.find(filter)
    .populate("user", "name email phone")
    .populate("reviewedBy", "name email")
    .sort("-createdAt")
    .limit(100);

  res.json({ success: true, count: applications.length, applications });
};

export const reviewVendorApplication = async (req, res) => {
  const { status, decisionNote } = req.body || {};
  if (!["approved", "rejected"].includes(status)) {
    return res.status(400).json({
      success: false,
      message: "Status must be approved or rejected",
    });
  }

  const application = await VendorApplication.findById(req.params.id);
  if (!application) {
    return res
      .status(404)
      .json({ success: false, message: "Vendor application not found" });
  }
  if (application.status !== "pending") {
    return res.status(409).json({
      success: false,
      message: "This application has already been reviewed",
    });
  }
  if (application.user.toString() === req.user._id.toString()) {
    return res.status(403).json({
      success: false,
      message: "You cannot review your own application",
    });
  }

  const user = await User.findById(application.user);
  if (!user) {
    return res
      .status(404)
      .json({ success: false, message: "Applicant account not found" });
  }

  const reviewedApplication = await VendorApplication.findOneAndUpdate(
    { _id: application._id, status: "pending" },
    {
      $set: {
        status,
        decisionNote:
          typeof decisionNote === "string" ? decisionNote.trim() : "",
        reviewedBy: req.user._id,
        reviewedAt: new Date(),
      },
    },
    { new: true, runValidators: true },
  );
  if (!reviewedApplication) {
    return res.status(409).json({
      success: false,
      message: "This application has already been reviewed",
    });
  }

  if (status === "approved") {
    user.roles = [...new Set([...getUserRoles(user), "customer", "vendor"])];
    user.role = "vendor";
    try {
      await user.save();
    } catch (error) {
      await VendorApplication.updateOne(
        {
          _id: reviewedApplication._id,
          status: "approved",
          reviewedBy: req.user._id,
        },
        {
          $set: {
            status: "pending",
            decisionNote: "",
            reviewedBy: null,
            reviewedAt: null,
          },
        },
      );
      throw error;
    }
  }

  res.json({ success: true, application: reviewedApplication });
};
