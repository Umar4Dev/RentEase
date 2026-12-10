import Product from "../models/Product.js";
import Category from "../models/Category.js";

// Public: browse with filters  ?category=ID&type=furniture&city=Mumbai&search=sofa&minRent=500&maxRent=2000
export const getProducts = async (req, res) => {
  const { category, type, city, search, minRent, maxRent } = req.query;
  const filter = { isActive: true };

  if (category) filter.category = category;

  if (type) {
    const cats = await Category.find({ type }).select("_id");
    filter.category = { $in: cats.map((c) => c._id) };
  }

  if (city) filter.city = new RegExp(`^${city}$`, "i");
  if (search) filter.name = new RegExp(search, "i");

  if (minRent || maxRent) {
    filter.monthlyRent = {};
    if (minRent) filter.monthlyRent.$gte = Number(minRent);
    if (maxRent) filter.monthlyRent.$lte = Number(maxRent);
  }

  const products = await Product.find(filter)
    .populate("category", "name type")
    .populate("vendor", "name")
    .sort("-createdAt");

  res.json({ success: true, count: products.length, products });
};

export const getProductById = async (req, res) => {
  const product = await Product.findById(req.params.id)
    .populate("category", "name type")
    .populate("vendor", "name phone");

  if (!product) {
    return res
      .status(404)
      .json({ success: false, message: "Product not found" });
  }
  res.json({ success: true, product });
};

// Vendor/admin: list my own products
export const getMyProducts = async (req, res) => {
  const filter = req.user.role === "admin" ? {} : { vendor: req.user._id };
  const products = await Product.find(filter)
    .populate("category", "name type")
    .sort("-createdAt");
  res.json({ success: true, count: products.length, products });
};

export const createProduct = async (req, res) => {
  const product = await Product.create({ ...req.body, vendor: req.user._id });
  res.status(201).json({ success: true, product });
};

export const updateProduct = async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    return res
      .status(404)
      .json({ success: false, message: "Product not found" });
  }

  const isOwner = product.vendor.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== "admin") {
    return res
      .status(403)
      .json({ success: false, message: "You can only edit your own products" });
  }

  delete req.body.vendor; // vendor can't be reassigned
  Object.assign(product, req.body);
  await product.save();

  res.json({ success: true, product });
};

export const deleteProduct = async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    return res
      .status(404)
      .json({ success: false, message: "Product not found" });
  }

  const isOwner = product.vendor.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== "admin") {
    return res
      .status(403)
      .json({
        success: false,
        message: "You can only delete your own products",
      });
  }

  await product.deleteOne();
  res.json({ success: true, message: "Product deleted" });
};
