import MaintenanceRequest from "../models/MaintenanceRequest.js";
import Product from "../models/Product.js";
import Rental from "../models/Rental.js";
import { hasRole } from "../utils/userRoles.js";

export const createRequest = async (req, res) => {
  const { rental: rentalId, product, issue } = req.body || {};
  if (
    !rentalId ||
    typeof issue !== "string" ||
    !issue.trim() ||
    issue.trim().length > 1000
  ) {
    return res
      .status(400)
      .json({
        success: false,
        message: "Rental and an issue (up to 1000 characters) are required",
      });
  }

  const rental = await Rental.findOne({ _id: rentalId, user: req.user._id });
  if (!rental)
    return res
      .status(404)
      .json({ success: false, message: "Rental not found" });

  if (!["active", "extended"].includes(rental.status)) {
    return res
      .status(400)
      .json({
        success: false,
        message: "Maintenance is only for active rentals",
      });
  }

  const rentalProductIds = rental.items.map((item) => item.product.toString());
  const selectedProductId =
    product || (rentalProductIds.length === 1 ? rentalProductIds[0] : null);
  if (!selectedProductId || !rentalProductIds.includes(selectedProductId.toString())) {
    return res.status(400).json({
      success: false,
      message: "Choose a product included in this rental",
    });
  }

  const request = await MaintenanceRequest.create({
    rental: rental._id,
    user: req.user._id,
    product: selectedProductId,
    issue: issue.trim(),
  });
  res.status(201).json({ success: true, request });
};

export const getMyRequests = async (req, res) => {
  const requests = await MaintenanceRequest.find({ user: req.user._id })
    .populate("product", "name")
    .sort("-createdAt");
  res.json({ success: true, count: requests.length, requests });
};

export const getAllRequests = async (req, res) => {
  const allowedStatuses = ["open", "in-progress", "resolved"];
  if (
    req.query.status !== undefined &&
    (typeof req.query.status !== "string" ||
      !allowedStatuses.includes(req.query.status))
  ) {
    return res
      .status(400)
      .json({ success: false, message: "Maintenance status is invalid" });
  }
  const filter = req.query.status ? { status: req.query.status } : {};
  if (!hasRole(req.user, "admin")) {
    const productIds = await Product.find({ vendor: req.user._id }).distinct("_id");
    filter.product = { $in: productIds };
  }

  const requests = await MaintenanceRequest.find(filter)
    .populate("user", "name phone")
    .populate("product", "name")
    .sort("-createdAt");
  res.json({ success: true, count: requests.length, requests });
};

export const updateRequestStatus = async (req, res) => {
  const { status } = req.body || {};
  if (!["open", "in-progress", "resolved"].includes(status)) {
    return res.status(400).json({ success: false, message: "Invalid status" });
  }

  const request = await MaintenanceRequest.findById(req.params.id);
  if (!request)
    return res
      .status(404)
      .json({ success: false, message: "Request not found" });

  if (!hasRole(req.user, "admin")) {
    if (!request.product) {
      return res.status(404).json({
        success: false,
        message: "Maintenance request not found",
      });
    }
    const product = await Product.findOne({
      _id: request.product,
      vendor: req.user._id,
    });
    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Maintenance request not found",
      });
    }
  }

  if (request.status === "resolved" && status !== "resolved") {
    return res.status(409).json({
      success: false,
      message: "A resolved request cannot be reopened",
    });
  }

  request.status = status;
  request.resolvedAt = status === "resolved" ? new Date() : undefined;
  await request.save();
  res.json({ success: true, request });
};
