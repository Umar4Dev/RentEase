import Category from "../models/Category.js";
import Product from "../models/Product.js";
import Rental from "../models/Rental.js";
import User from "../models/User.js";
import { getUserRoles, hasRole } from "../utils/userRoles.js";
import { productImageStorage } from "../utils/productImageStorage.js";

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

const badRequest = (message) =>
  Object.assign(new Error(message), { statusCode: 400 });

const parseJsonField = (value, fieldName) => {
  if (typeof value !== "string") return value;
  try {
    return JSON.parse(value);
  } catch {
    throw badRequest(`${fieldName} must be valid JSON`);
  }
};

const normalizeProductFields = (body, isMultipart) => {
  const fields = selectEditableFields(body);
  delete fields.images;

  for (const field of ["monthlyRent", "securityDeposit", "stock"]) {
    if (!Object.hasOwn(fields, field)) continue;
    const value = Number(fields[field]);
    if (!Number.isFinite(value) || (field === "stock" && !Number.isInteger(value))) {
      throw badRequest(`${field} must be a valid number`);
    }
    fields[field] = value;
  }

  if (Object.hasOwn(fields, "tenureOptions")) {
    const parsedTenures = parseJsonField(fields.tenureOptions, "tenureOptions");
    if (!Array.isArray(parsedTenures)) {
      throw badRequest("tenureOptions must be an array");
    }
    fields.tenureOptions = parsedTenures.map((tenure) => {
      const value = Number(tenure);
      if (!Number.isInteger(value) || value < 1) {
        throw badRequest("Rental tenures must be positive whole numbers");
      }
      return value;
    });
  }

  if (typeof fields.isActive === "string" && isMultipart) {
    if (fields.isActive !== "true" && fields.isActive !== "false") {
      throw badRequest("isActive must be true or false");
    }
    fields.isActive = fields.isActive === "true";
  }
  if (
    Object.hasOwn(fields, "isActive") &&
    typeof fields.isActive !== "boolean"
  ) {
    throw badRequest("isActive must be true or false");
  }

  return fields;
};

const resolveProductImages = (body, uploadedImageUrls, existingImages = []) => {
  let images;
  if (body.imageOrder !== undefined) {
    const imageOrder = parseJsonField(body.imageOrder, "imageOrder");
    if (!Array.isArray(imageOrder)) {
      throw badRequest("imageOrder must be an array");
    }

    const existingByUrl = new Map(
      existingImages.map((image) => [
        productImageStorage.normalizeImageUrl(image),
        image,
      ]),
    );
    const usedFiles = new Set();
    images = imageOrder.map((entry) => {
      if (entry?.type === "existing") {
        const existingImage = existingByUrl.get(
          productImageStorage.normalizeImageUrl(entry.url),
        );
        if (!existingImage) {
          throw badRequest("An existing product image is invalid");
        }
        return existingImage;
      }
      if (entry?.type === "new") {
        const index = Number(entry.index);
        if (
          !Number.isInteger(index) ||
          index < 0 ||
          index >= uploadedImageUrls.length ||
          usedFiles.has(index)
        ) {
          throw badRequest("The uploaded image order is invalid");
        }
        usedFiles.add(index);
        return uploadedImageUrls[index];
      }
      throw badRequest("The product image order is invalid");
    });
    if (usedFiles.size !== uploadedImageUrls.length) {
      throw badRequest("The uploaded image order is invalid");
    }
  } else if (Array.isArray(body.images)) {
    images = [...body.images, ...uploadedImageUrls];
  } else {
    images = [...existingImages, ...uploadedImageUrls];
  }

  if (images.length > 3) {
    throw badRequest("A product can have no more than 3 images");
  }
  return images;
};

const getUploadedImageUrls = (req) =>
  (req.files || []).map(productImageStorage.toImageUrl);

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

  const filter = { isActive: { $ne: false } };
  const categoryFilter = { isActive: { $ne: false } };
  if (type) {
    if (!["furniture", "appliance"].includes(type)) {
      return res.status(400).json({
        success: false,
        message: "Type must be furniture or appliance",
      });
    }
    categoryFilter.type = type;
  }

  const activeCategories = await Category.find(categoryFilter).select("_id");
  const activeCategoryIds = activeCategories.map((item) => item._id);
  if (type) {
    filter.category = { $in: activeCategoryIds };
  } else if (category) {
    filter.category = activeCategoryIds.some(
      (id) => String(id) === String(category),
    )
      ? category
      : { $in: [] };
  } else {
    filter.category = { $in: activeCategoryIds };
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
      .populate("category", "name type isActive")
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
    isActive: { $ne: false },
  })
    .populate({
      path: "category",
      select: "name type isActive",
      match: { isActive: { $ne: false } },
    })
    .populate("vendor", "name");

  if (!product || !product.category) {
    return res
      .status(404)
      .json({ success: false, message: "Product not found" });
  }
  res.json({ success: true, product });
};

export const getMyProducts = async (req, res) => {
  const isAdmin = hasRole(req.user, "admin");
  let filter = { vendor: req.user._id };
  if (isAdmin) {
    const status = req.query?.status ?? "active";
    if (status !== "active" && status !== "archived") {
      return res.status(400).json({
        success: false,
        message: "Status must be active or archived",
      });
    }
    filter =
      status === "archived"
        ? { isActive: false }
        : { isActive: { $ne: false } };
  }
  const products = await Product.find(filter)
    .populate("category", "name type isActive")
    .sort("-createdAt");
  res.json({ success: true, count: products.length, products });
};

export const getMyProductById = async (req, res) => {
  const filter = hasRole(req.user, "admin")
    ? { _id: req.params.id }
    : { _id: req.params.id, vendor: req.user._id };
  const product = await Product.findOne(filter).populate(
    "category",
    "name type isActive",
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
  const uploadedImageUrls = getUploadedImageUrls(req);
  const isAdmin = hasRole(req.user, "admin");
  const requestedVendor =
    typeof body.vendor === "string" ? body.vendor.trim() : body.vendor;
  try {
    let ownerId = req.user._id;

    if (isAdmin && requestedVendor) {
      const vendor = await User.findById(requestedVendor);
      if (!vendor || !hasRole(vendor, "vendor")) {
        throw badRequest("Choose an approved Vendor for this product");
      }
      ownerId = vendor._id;
    }

    const fields = normalizeProductFields(
      body,
      req.is?.("multipart/form-data") ?? false,
    );
    if (
      !fields.category ||
      !(await Category.exists({
        _id: fields.category,
        isActive: { $ne: false },
      }))
    ) {
      throw badRequest("Choose an active category");
    }
    const city =
      typeof body.city === "string" && body.city.trim()
        ? body.city.trim()
        : "Mumbai";
    fields.images = resolveProductImages(body, uploadedImageUrls);
    const product = await Product.create({
      ...fields,
      vendor: ownerId,
      city,
    });
    return res.status(201).json({ success: true, product });
  } catch (error) {
    await productImageStorage.deleteFiles(uploadedImageUrls);
    if (error.statusCode === 400) {
      return res.status(400).json({ success: false, message: error.message });
    }
    throw error;
  }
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
  const body = req.body || {};
  const uploadedImageUrls = getUploadedImageUrls(req);
  let product;
  try {
    product = await findEditableProduct(req, res);
  } catch (error) {
    await productImageStorage.deleteFiles(uploadedImageUrls);
    throw error;
  }
  if (!product) {
    await productImageStorage.deleteFiles(uploadedImageUrls);
    return;
  }

  const originalImages = product.images || [];
  let removedImages = [];
  try {
    const fields = normalizeProductFields(
      body,
      req.is?.("multipart/form-data") ?? false,
    );
    const hasImageChanges =
      body.imageOrder !== undefined ||
      Object.hasOwn(body, "images") ||
      uploadedImageUrls.length > 0;
    if (hasImageChanges) {
      fields.images = resolveProductImages(
        body,
        uploadedImageUrls,
        originalImages,
      );
    }

    if (Object.keys(fields).length === 0) {
      throw badRequest("Provide at least one product field");
    }
    if (
      fields.category &&
      !(await Category.exists({
        _id: fields.category,
        isActive: { $ne: false },
      }))
    ) {
      throw badRequest("Choose an active category");
    }

    if (hasImageChanges) {
      const retainedImageUrls = new Set(
        fields.images.map(productImageStorage.normalizeImageUrl),
      );
      removedImages = originalImages.filter(
        (image) =>
          !retainedImageUrls.has(productImageStorage.normalizeImageUrl(image)),
      );
    }
    for (const [key, value] of Object.entries(fields)) product[key] = value;
    await product.save();
  } catch (error) {
    await productImageStorage.deleteFiles(uploadedImageUrls);
    if (error.statusCode === 400) {
      return res.status(400).json({ success: false, message: error.message });
    }
    throw error;
  }

  await productImageStorage.deleteFiles(removedImages);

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

  const hasRentalHistory = await Rental.exists({
    "items.product": product._id,
  });
  if (hasRentalHistory) {
    return res.status(409).json({
      success: false,
      message: "This product has rental history. Archive it instead.",
    });
  }

  await Product.findByIdAndDelete(product._id);
  await productImageStorage.deleteFiles(product.images || []);
  res.json({ success: true, message: "Product permanently deleted" });
};
