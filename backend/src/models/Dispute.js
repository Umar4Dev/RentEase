import mongoose from "mongoose";

const disputeSchema = new mongoose.Schema(
  {
    rental: { type: mongoose.Schema.Types.ObjectId, ref: "Rental", required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    reason: { type: String, required: true, trim: true, maxlength: 1000 },
    status: {
      type: String,
      enum: ["open", "under_review", "resolved"],
      default: "open",
    },
    adminNote: { type: String, trim: true, maxlength: 1000, default: "" },
    refundAmount: { type: Number, default: 0, min: 0 },
    resolvedAt: Date,
  },
  { timestamps: true }
);

export default mongoose.model("Dispute", disputeSchema);