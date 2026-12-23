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
    if (
      !Number.isFinite(value) ||
      (field === "stock" && !Number.isInteger(value))
    ) {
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

const resolveProductImages = (
  body,
  uploadedImages,
  existingImages = [],
  existingPublicIds = [],
) => {
  const existingRecords = existingImages.map((url, index) => ({
    url,
    publicId: existingPublicIds[index] || "",
  }));

  const existingByUrl = new Map(
    existingRecords.map((image) => [
      productImageStorage.normalizeImageUrl(image.url),
      image,
    ]),
  );

  let records;

  if (body.imageOrder !== undefined) {
    const imageOrder = parseJsonField(body.imageOrder, "imageOrder");

    if (!Array.isArray(imageOrder)) {
      throw badRequest("imageOrder must be an array");
    }

    const usedFiles = new Set();

    records = imageOrder.map((entry) => {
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
          index >= uploadedImages.length ||
          usedFiles.has(index)
        ) {
          throw badRequest("The uploaded image order is invalid");
        }

        usedFiles.add(index);
        return uploadedImages[index];
      }

      throw badRequest("The product image order is invalid");
    });

    if (usedFiles.size !== uploadedImages.length) {
      throw badRequest("The uploaded image order is invalid");
    }
  } else if (Array.isArray(body.images)) {
    records = [
      ...body.images.map(
        (url) =>
          existingByUrl.get(productImageStorage.normalizeImageUrl(url)) || {
            url,
            publicId: "",
          },
      ),
      ...uploadedImages,
    ];
  } else {
    records = [...existingRecords, ...uploadedImages];
  }

  if (records.length > 3) {
    throw badRequest("A product can have no more than 3 images");
  }

  return {
    images: records.map((image) => image.url),
    imagePublicIds: records.map((image) => image.publicId || ""),
  };
};

const getUploadedImages = (req) =>
  (req.files || []).map((file) => ({
    url: productImageStorage.toImageUrl(file),
    publicId: productImageStorage.toPublicId(file),
  }));
const cleanupUploadedImages = (req) =>
  productImageStorage.deleteUploadedFiles(req.files || []);
const productWithImageUrls = (product) => {
  const data = product.toObject ? product.toObject() : { ...product };

  // Keep Cloudinary public IDs internal.
  delete data.imagePublicIds;

  return {
    ...data,
    images: (data.images || []).map((image) =>
      productImageStorage.getFullImageUrl(image),
    ),
  };
};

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
    products: products.map(productWithImageUrls),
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
  res.json({
    success: true,
    product: productWithImageUrls(product),
  });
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
  res.json({
    success: true,
    count: products.length,
    products: products.map(productWithImageUrls),
  });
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
  res.json({
    success: true,
    product: productWithImageUrls(product),
  });
};

export const createProduct = async (req, res) => {
  try {
    const uploadedImages = getUploadedImages(req);
    const fields = normalizeProductFields(req.body , true);
    const imageData = resolveProductImages(req.body, uploadedImages);
    fields.images = imageData.images;
    fields.imagePublicIds = imageData.imagePublicIds;
    const product = await Product.create({
      ...fields,
      vendor: req.user._id,
    });

    return res.status(201).json({
      success: true,
      message: "Product created successfully",
      data: productWithImageUrls(product),
    });
  } catch (error) {
    await cleanupUploadedImages(req);

    if (error.statusCode) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to create product",
    });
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
  const uploadedImages = getUploadedImages(req);

  try {
    const product = await findEditableProduct(req);
    const originalImages = product.images || [];
    const originalPublicIds = product.imagePublicIds || [];
    const fields = normalizeProductFields(req.body , true );
    const hasImageChanges =
      req.body.imageOrder !== undefined ||
      Object.hasOwn(req.body, "images") ||
      uploadedImages.length > 0;

    if (hasImageChanges) {
      const imageData = resolveProductImages(
        req.body,
        uploadedImages,
        originalImages,
        originalPublicIds,
      );

      product.images = imageData.images;
      product.imagePublicIds = imageData.imagePublicIds;
    }

    Object.assign(product, fields);

    const retainedImages = new Set(
      (product.images || []).map((image) =>
        productImageStorage.normalizeImageUrl(image),
      ),
    );

    const removedImages = [];
    const removedPublicIds = [];

    originalImages.forEach((image, index) => {
      const normalizedImage = productImageStorage.normalizeImageUrl(image);

      if (!retainedImages.has(normalizedImage)) {
        removedImages.push(image);

        if (originalPublicIds[index]) {
          removedPublicIds.push(originalPublicIds[index]);
        }
      }
    });

    await product.save();

    await productImageStorage.deleteFiles(removedImages, removedPublicIds);

    return res.status(200).json({
      success: true,
      message: "Product updated successfully",
      data: productWithImageUrls(product),
    });
  } catch (error) {
    await cleanupUploadedImages(req);

    if (error.statusCode) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to update product",
    });
  }
};

export const updateProductAvailability = async (req, res) => {
  const product = await findEditableProduct(req, res);
  if (!product) return;

  const { stock } = req.body || {};
  let { isActive } = req.body || {};
  if (isActive === "true") isActive = true;
  if (isActive === "false") isActive = false;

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
  res.json({
    success: true,
    product: productWithImageUrls(product),
  });
};

export const deleteProduct = async (req, res) => {
  try {
    const product = await findEditableProduct(req);

    const hasRentalHistory = await Rental.exists({
      product: product._id,
    });

    if (hasRentalHistory) {
      return res.status(400).json({
        success: false,
        message: "Cannot delete a product with rental history",
      });
    }

    await Product.findByIdAndDelete(product._id);

    await productImageStorage.deleteFiles(
      product.images || [],
      product.imagePublicIds || [],
    );

    return res.status(200).json({
      success: true,
      message: "Product deleted successfully",
    });
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to delete product",
    });
  }
};
