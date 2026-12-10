import Rental from "../models/Rental.js";
import Product from "../models/Product.js";

const addMonths = (date, months) => {
  const d = new Date(date);
  d.setMonth(d.getMonth() + months);
  return d;
};

const restoreStock = (rental) =>
  Promise.all(
    rental.items.map((i) =>
      Product.updateOne({ _id: i.product }, { $inc: { stock: i.quantity } }),
    ),
  );

export const createRental = async (req, res) => {
  const { items, deliveryDate, deliveryAddress } = req.body || {};

  if (!Array.isArray(items) || items.length === 0 || !deliveryDate) {
    return res
      .status(400)
      .json({
        success: false,
        message: "Items and delivery date are required",
      });
  }
  if (!deliveryAddress?.line1 || !deliveryAddress?.city) {
    return res
      .status(400)
      .json({
        success: false,
        message: "Delivery address (line1, city) is required",
      });
  }

  const delivery = new Date(deliveryDate);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (isNaN(delivery) || delivery < today) {
    return res
      .status(400)
      .json({
        success: false,
        message: "Delivery date must be today or later",
      });
  }

  const reserved = [];
  const rentalItems = [];

  try {
    for (const item of items) {
      const quantity = Number(item.quantity) || 1;
      const tenureMonths = Number(item.tenureMonths);

      const product = await Product.findById(item.product);
      if (!product || !product.isActive)
        throw new Error("A product in your cart is unavailable");
      if (!product.tenureOptions.includes(tenureMonths)) {
        throw new Error(`Invalid tenure for ${product.name}`);
      }

      // Atomic stock check + reduce, so two users can't rent the last item
      const updated = await Product.findOneAndUpdate(
        { _id: product._id, stock: { $gte: quantity } },
        { $inc: { stock: -quantity } },
        { new: true },
      );
      if (!updated) throw new Error(`Not enough stock for ${product.name}`);

      reserved.push({ id: product._id, qty: quantity });
      rentalItems.push({
        product: product._id,
        quantity,
        tenureMonths,
        monthlyRent: product.monthlyRent, // price comes from DB, never from the client
        securityDeposit: product.securityDeposit,
      });
    }

    const totalMonthlyRent = rentalItems.reduce(
      (s, i) => s + i.monthlyRent * i.quantity,
      0,
    );
    const totalDeposit = rentalItems.reduce(
      (s, i) => s + i.securityDeposit * i.quantity,
      0,
    );

    const rental = await Rental.create({
      user: req.user._id,
      items: rentalItems,
      deliveryDate: delivery,
      deliveryAddress,
      totalMonthlyRent,
      totalDeposit,
    });

    res.status(201).json({ success: true, rental });
  } catch (err) {
    // Put back any stock we already reserved
    await Promise.all(
      reserved.map((r) =>
        Product.updateOne({ _id: r.id }, { $inc: { stock: r.qty } }),
      ),
    );
    res.status(400).json({ success: false, message: err.message });
  }
};

export const getMyRentals = async (req, res) => {
  const filter = { user: req.user._id };
  if (req.query.status) filter.status = req.query.status;

  const rentals = await Rental.find(filter)
    .populate("items.product", "name images city")
    .sort("-createdAt");
  res.json({ success: true, count: rentals.length, rentals });
};

export const getRentalById = async (req, res) => {
  const rental = await Rental.findById(req.params.id)
    .populate("items.product", "name images city")
    .populate("user", "name email phone");

  if (!rental)
    return res
      .status(404)
      .json({ success: false, message: "Rental not found" });

  const isOwner = rental.user._id.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== "admin") {
    return res
      .status(403)
      .json({ success: false, message: "Not allowed to view this rental" });
  }
  res.json({ success: true, rental });
};

export const cancelRental = async (req, res) => {
  const rental = await Rental.findOne({
    _id: req.params.id,
    user: req.user._id,
  });
  if (!rental)
    return res
      .status(404)
      .json({ success: false, message: "Rental not found" });

  if (rental.status !== "pending") {
    return res
      .status(400)
      .json({
        success: false,
        message: "Only pending rentals can be cancelled",
      });
  }

  rental.status = "cancelled";
  await rental.save();
  await restoreStock(rental);
  res.json({ success: true, rental });
};

export const extendRental = async (req, res) => {
  const months = Number((req.body || {}).months);
  if (!months || months < 1 || months > 24) {
    return res
      .status(400)
      .json({ success: false, message: "Provide months between 1 and 24" });
  }

  const rental = await Rental.findOne({
    _id: req.params.id,
    user: req.user._id,
  });
  if (!rental)
    return res
      .status(404)
      .json({ success: false, message: "Rental not found" });

  if (!["active", "extended"].includes(rental.status)) {
    return res
      .status(400)
      .json({ success: false, message: "Only active rentals can be extended" });
  }

  rental.endDate = addMonths(rental.endDate, months);
  rental.status = "extended";
  await rental.save();
  res.json({ success: true, rental });
};

// ---------- Admin ----------

export const getAllRentals = async (req, res) => {
  const filter = req.query.status ? { status: req.query.status } : {};
  const rentals = await Rental.find(filter)
    .populate("user", "name email phone")
    .populate("items.product", "name")
    .sort("-createdAt");
  res.json({ success: true, count: rentals.length, rentals });
};

export const updateRentalStatus = async (req, res) => {
  const { status, damageCharges, pickupDate } = req.body || {};

  if (!["active", "returned", "cancelled"].includes(status)) {
    return res
      .status(400)
      .json({
        success: false,
        message: "Status must be active, returned or cancelled",
      });
  }

  const rental = await Rental.findById(req.params.id);
  if (!rental)
    return res
      .status(404)
      .json({ success: false, message: "Rental not found" });

  const wasClosed = ["returned", "cancelled"].includes(rental.status);
  if (wasClosed) {
    return res
      .status(400)
      .json({ success: false, message: `Rental is already ${rental.status}` });
  }

  if (status === "active") {
    const maxTenure = Math.max(...rental.items.map((i) => i.tenureMonths));
    rental.startDate = rental.deliveryDate;
    rental.endDate = addMonths(rental.deliveryDate, maxTenure);
  } else {
    // returned or cancelled: items go back into stock
    await restoreStock(rental);
    if (status === "returned") {
      rental.pickupDate = pickupDate ? new Date(pickupDate) : new Date();
      rental.damageCharges = Number(damageCharges) || 0;
    }
  }

  rental.status = status;
  await rental.save();
  res.json({ success: true, rental });
};
