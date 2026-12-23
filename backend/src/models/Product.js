import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },

    // Image URLs (Cloudinary or legacy local uploads)
    images: [String],

    // Cloudinary public IDs in the same order as images.
    // Legacy local images will have no public ID.
    imagePublicIds: {
      type: [String],
      default: [],
    },

    monthlyRent: { type: Number, required: true, min: 0 },
    securityDeposit: { type: Number, required: true, min: 0 },
    tenureOptions: { type: [Number], default: [3, 6, 12] },
    stock: { type: Number, required: true, min: 0, default: 0 },

    vendor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    city: { type: String, required: true, trim: true, default: "Mumbai" },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export default mongoose.model("Product", productSchema);
