import Category from "../models/Category.js";
import Product from "../models/Product.js";
import User from "../models/User.js";
import { getUserRoles, hasRole } from "../utils/userRoles.js";

const editableFields = [
  "name",
  "description",
  "category",
  "images",
  "monthlyRent",
  "securityDeposit",
  "tenureOptions",
  "stock",
  "city",
  "isActive",
];

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const getPageOptions = (query) => {
  const page = Number.parseInt(query.page, 10) || 1;
  const limit = Number.parseInt(query.limit, 10) || 20;
  if (page < 1 || limit < 1 || limit > 100) return null;
  return { page, limit, skip: (page - 1) * limit };
};

const selectEditableFields = (body) =>
  Object.fromEntries(
    editableFields
      .filter((field) => Object.hasOwn(body, field))
      .map((field) => [field, body[field]]),
  );

export const getProducts = async (req, res) => {
  const { category, type, city, search, minRent, maxRent } = req.query;
  const pageOptions = getPageOptions(req.query);
  if (!pageOptions) {
    return res.status(400).json({
      success: false,
      message: "Page must be positive and limit must be between 1 and 100",
    });
  }
  if (search && (typeof search !== "string" || search.length > 80)) {
    return res
      .status(400)
      .json({ success: false, message: "Search text is too long" });
  }

  const filter = { isActive: true };
  if (category) filter.category = category;

  if (type) {
    if (!["furniture", "appliance"].includes(type)) {
      return res.status(400).json({
        success: false,
        message: "Type must be furniture or appliance",
      });
    }
    const categories = await Category.find({ type }).select("_id");
    filter.category = { $in: categories.map((item) => item._id) };
  }
  if (city && typeof city === "string") {
    filter.city = new RegExp(`^${escapeRegex(city.trim())}$`, "i");
  }
  if (search) {
    filter.name = new RegExp(escapeRegex(search.trim()), "i");
  }

  if (minRent !== undefined || maxRent !== undefined) {
    const rentFilter = {};
    for (const [key, operator] of [
      ["minRent", "$gte"],
      ["maxRent", "$lte"],
    ]) {
      if (req.query[key] === undefined) continue;
      const value = Number(req.query[key]);
      if (!Number.isFinite(value) || value < 0) {
        return res.status(400).json({
          success: false,
          message: `${key} must be a non-negative number`,
        });
      }
      rentFilter[operator] = value;
    }
    filter.monthlyRent = rentFilter;
  }

  const [products, total] = await Promise.all([
    Product.find(filter)
      .populate("category", "name type")
      .populate("vendor", "name")
      .sort("-createdAt")
      .skip(pageOptions.skip)
      .limit(pageOptions.limit),
    Product.countDocuments(filter),
  ]);

  res.json({
    success: true,
    count: products.length,
    total,
    page: pageOptions.page,
    limit: pageOptions.limit,
    products,
  });
};

export const getProductById = async (req, res) => {
  const product = await Product.findOne({
    _id: req.params.id,
    isActive: true,
  })
    .populate("category", "name type")
    .populate("vendor", "name");

  if (!product) {
    return res
      .status(404)
      .json({ success: false, message: "Product not found" });
  }
  res.json({ success: true, product });
};

export const getMyProducts = async (req, res) => {
  const filter = hasRole(req.user, "admin")
    ? {}
    : { vendor: req.user._id };
  const products = await Product.find(filter)
    .populate("category", "name type")
    .sort("-createdAt");
  res.json({ success: true, count: products.length, products });
};

export const getMyProductById = async (req, res) => {
  const filter = hasRole(req.user, "admin")
    ? { _id: req.params.id }
    : { _id: req.params.id, vendor: req.user._id };
  const product = await Product.findOne(filter).populate(
    "category",
    "name type",
  );

  if (!product) {
    return res
      .status(404)
      .json({ success: false, message: "Product not found" });
  }
  res.json({ success: true, product });
};

export const createProduct = async (req, res) => {
  const body = req.body || {};
  const vendorId = hasRole(req.user, "admin") ? body.vendor : req.user._id;
  if (!vendorId) {
    return res.status(400).json({
      success: false,
      message: "Admin must choose which Vendor owns this product",
    });
  }

  const vendor = await User.findById(vendorId);
  if (!vendor || !hasRole(vendor, "vendor")) {
    return res.status(400).json({
      success: false,
      message: "Choose an approved Vendor for this product",
    });
  }

  const fields = selectEditableFields(body);
  if (!fields.category || !(await Category.exists({ _id: fields.category }))) {
    return res
      .status(400)
      .json({ success: false, message: "Choose an existing category" });
  }
  const product = await Product.create({ ...fields, vendor: vendor._id });
  res.status(201).json({ success: true, product });
};

const findEditableProduct = async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    res.status(404).json({ success: false, message: "Product not found" });
    return null;
  }

  const isOwner = product.vendor.toString() === req.user._id.toString();
  if (!isOwner && !hasRole(req.user, "admin")) {
    res.status(404).json({ success: false, message: "Product not found" });
    return null;
  }
  return product;
};

export const updateProduct = async (req, res) => {
  const product = await findEditableProduct(req, res);
  if (!product) return;

  const fields = selectEditableFields(req.body || {});
  if (Object.keys(fields).length === 0) {
    return res
      .status(400)
      .json({ success: false, message: "Provide at least one product field" });
  }
  if (
    fields.category &&
    !(await Category.exists({ _id: fields.category }))
  ) {
    return res
      .status(400)
      .json({ success: false, message: "Choose an existing category" });
  }
  for (const [key, value] of Object.entries(fields)) product[key] = value;
  await product.save();

  res.json({ success: true, product });
};

export const updateProductAvailability = async (req, res) => {
  const product = await findEditableProduct(req, res);
  if (!product) return;

  const { stock, isActive } = req.body || {};
  if (stock !== undefined && (!Number.isInteger(stock) || stock < 0)) {
    return res.status(400).json({
      success: false,
      message: "Stock must be a whole number zero or greater",
    });
  }
  if (isActive !== undefined && typeof isActive !== "boolean") {
    return res
      .status(400)
      .json({ success: false, message: "isActive must be true or false" });
  }
  if (stock === undefined && isActive === undefined) {
    return res.status(400).json({
      success: false,
      message: "Provide stock or isActive to change availability",
    });
  }

  if (stock !== undefined) product.stock = stock;
  if (isActive !== undefined) product.isActive = isActive;
  await product.save();
  res.json({ success: true, product });
};

export const deleteProduct = async (req, res) => {
  const product = await findEditableProduct(req, res);
  if (!product) return;

  product.isActive = false;
  await product.save();
  res.json({ success: true, message: "Product archived", product });
};
