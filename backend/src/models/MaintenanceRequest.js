import mongoose from "mongoose";

const maintenanceSchema = new mongoose.Schema(
  {
    rental: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Rental",
      required: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product" },
    issue: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ["open", "in-progress", "resolved"],
      default: "open",
    },
    resolvedAt: Date, // used for the "resolution time" KPI
  },
  { timestamps: true }
);

export default mongoose.model("MaintenanceRequest", maintenanceSchema);