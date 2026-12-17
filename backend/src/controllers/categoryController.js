import Category from "../models/Category.js";
import Product from "../models/Product.js";
import { hasRole } from "../utils/userRoles.js";

export const getCategories = async (req, res) => {
  const allowedTypes = ["furniture", "appliance"];
  if (
    req.query.type !== undefined &&
    (typeof req.query.type !== "string" ||
      !allowedTypes.includes(req.query.type))
  ) {
    return res.status(400).json({
      success: false,
      message: "Type must be furniture or appliance",
    });
  }
  const filter = req.query.type ? { type: req.query.type } : {};
  if (!hasRole(req.user, "admin")) {
    filter.isActive = { $ne: false };
  }
  const categories = await Category.find(filter).sort("name");
  res.json({ success: true, count: categories.length, categories });
};

export const createCategory = async (req, res) => {
  const body = req.body || {};

  if (Array.isArray(body)) {
    const categories = await Category.insertMany(body, { ordered: false });
    return res.status(201).json({ success: true, categories });
  }

  const { name, type } = body;
  if (!name || !type) {
    return res
      .status(400)
      .json({ success: false, message: "Name and type are required" });
  }
  const category = await Category.create({ name, type });
  res.status(201).json({ success: true, category });
};

export const updateCategory = async (req, res) => {
  const category = await Category.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!category) {
    return res
      .status(404)
      .json({ success: false, message: "Category not found" });
  }
  res.json({ success: true, category });
};

export const deleteCategory = async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) {
    return res
      .status(404)
      .json({ success: false, message: "Category not found" });
  }

  const hasProducts = await Product.exists({ category: category._id });
  if (hasProducts) {
    return res.status(409).json({
      success: false,
      message: "Categories used by products cannot be deleted",
    });
  }

  await Category.findByIdAndDelete(req.params.id);
  res.json({ success: true, message: "Category deleted" });
};
