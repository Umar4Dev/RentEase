import MaintenanceRequest from "../models/MaintenanceRequest.js";
import Rental from "../models/Rental.js";

export const createRequest = async (req, res) => {
  const { rental: rentalId, product, issue } = req.body || {};
  if (!rentalId || !issue) {
    return res
      .status(400)
      .json({ success: false, message: "Rental and issue are required" });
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

  const request = await MaintenanceRequest.create({
    rental: rental._id,
    user: req.user._id,
    product,
    issue,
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
  const filter = req.query.status ? { status: req.query.status } : {};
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

  request.status = status;
  request.resolvedAt = status === "resolved" ? new Date() : undefined;
  await request.save();
  res.json({ success: true, request });
};
