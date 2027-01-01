import Dispute from "../models/Dispute.js";
import Rental from "../models/Rental.js";

const fail = (res, code, message) =>
  res.status(code).json({ success: false, message });

const rentalDetails = {
  path: "rental",
  select: "items status totalDeposit damageCharges",
  populate: { path: "items.product", select: "name" },
};

// Customer raises a dispute on their own rental
export const createDispute = async (req, res) => {
  const { rentalId, reason } = req.body || {};
  if (!rentalId || typeof reason !== "string" || !reason.trim()) {
    return fail(res, 400, "Rental and reason are required");
  }

  const rental = await Rental.findOne({ _id: rentalId, user: req.user._id });
  if (!rental) return fail(res, 404, "Rental not found");

  const existing = await Dispute.exists({
    rental: rental._id,
    status: { $ne: "resolved" },
  });
  if (existing) return fail(res, 409, "A dispute is already open for this rental");

  const dispute = await Dispute.create({
    rental: rental._id,
    user: req.user._id,
    reason,
  });
  res.status(201).json({ success: true, dispute });
};

export const getMyDisputes = async (req, res) => {
  const disputes = await Dispute.find({ user: req.user._id })
    .populate(rentalDetails)
    .sort("-createdAt");
  res.json({ success: true, disputes });
};

export const getAllDisputes = async (req, res) => {
  const disputes = await Dispute.find()
    .populate("user", "name email phone")
    .populate(rentalDetails)
    .sort("-createdAt");
  res.json({ success: true, disputes });
};

export const updateDispute = async (req, res) => {
  const { status, adminNote, refundAmount } = req.body || {};
  if (!["under_review", "resolved"].includes(status)) {
    return fail(res, 400, "Status must be under_review or resolved");
  }
  const note = typeof adminNote === "string" ? adminNote.trim() : "";
  if (status === "resolved" && !note) {
    return fail(res, 400, "Add a note before resolving");
  }

  const current = await Dispute.findById(req.params.id);
  if (!current) return fail(res, 404, "Dispute not found");

  // Money can only be given back when resolving, up to the damage charge
  const refund = status === "resolved" ? Number(refundAmount || 0) : 0;
  const rental = await Rental.findById(current.rental).select("damageCharges");
  if (!Number.isFinite(refund) || refund < 0 || refund > (rental?.damageCharges || 0)) {
    return fail(res, 400, `Refund must be between 0 and ${rental?.damageCharges || 0}`);
  }

  const update = { status };
  if (note) update.adminNote = note;
  if (status === "resolved") {
    update.resolvedAt = new Date();
    update.refundAmount = refund;
  }

  // The status condition stops the same dispute being resolved (and refunded) twice
  const dispute = await Dispute.findOneAndUpdate(
    { _id: current._id, status: { $ne: "resolved" } },
    { $set: update },
    { new: true, runValidators: true },
  );
  if (!dispute) return fail(res, 409, "This dispute is already resolved");

  if (refund > 0) {
    const result = await Rental.updateOne(
      { _id: current.rental, damageCharges: { $gte: refund } },
      { $inc: { damageCharges: -refund } },
    );
    if (result.modifiedCount === 0) {
      await Dispute.updateOne(
        { _id: dispute._id },
        { $set: { status: "under_review", refundAmount: 0 }, $unset: { resolvedAt: 1 } },
      );
      return fail(res, 409, "The damage charge changed. Check it and try again");
    }
  }

  res.json({ success: true, dispute });
};