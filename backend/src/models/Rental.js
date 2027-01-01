import mongoose from "mongoose";

const rentalItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    quantity: { type: Number, default: 1, min: 1 },
    tenureMonths: { type: Number, required: true },
    monthlyRent: { type: Number, required: true },
    securityDeposit: { type: Number, required: true },
  },
  { _id: false }
);

const rentalSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    items: { type: [rentalItemSchema], required: true },
    deliveryDate: { type: Date, required: true },
    deliveryAddress: {
      line1: { type: String, required: true },
      city: { type: String, required: true },
      state: String,
      pincode: String,
    },
    startDate: Date,
    endDate: Date,
    pickupDate: Date,
    status: {
      type: String,
      enum: ["pending", "active", "returned", "extended", "cancelled"],
      default: "pending",
    },
    totalMonthlyRent: { type: Number, default: 0 },
    totalDeposit: { type: Number, default: 0 },
    damageCharges: { type: Number, default: 0 },
    inspectionStatus: { type: String, enum: ["pending", "done"] },
    condition: { type: String, enum: ["good", "damaged"] },
    inspectionNote: String,
    inspectedAt: Date,
  },
  { timestamps: true }
);

export default mongoose.model("Rental", rentalSchema);