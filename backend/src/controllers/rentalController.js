import Rental from "../models/Rental.js";
import Product from "../models/Product.js";
import { hasRole } from "../utils/userRoles.js";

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

const apiError = (message, statusCode = 400) =>
  Object.assign(new Error(message), { statusCode });

const fail = (res, code, message) =>
  res.status(code).json({ success: false, message });

const RENTAL_STATUSES = ["pending", "active", "returned", "extended", "cancelled"];

export const createRental = async (req, res, next) => {
  const { items, deliveryDate, deliveryAddress } = req.body || {};

  if (!Array.isArray(items) || items.length === 0 || !deliveryDate) {
    return fail(res, 400, "Items and delivery date are required");
  }
  if (
    typeof deliveryAddress?.line1 !== "string" ||
    !deliveryAddress.line1.trim() ||
    typeof deliveryAddress?.city !== "string" ||
    !deliveryAddress.city.trim()
  ) {
    return fail(res, 400, "Delivery address (line1, city) is required");
  }

  const delivery = new Date(deliveryDate);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (isNaN(delivery) || delivery < today) {
    return fail(res, 400, "Delivery date must be today or later");
  }

  const reserved = [];
  const rentalItems = [];

  try {
    for (const item of items) {
      if (!item || typeof item !== "object") {
        throw apiError("Each rental item must be an object");
      }
      const quantity = item.quantity === undefined ? 1 : Number(item.quantity);
      const tenureMonths = Number(item.tenureMonths);
      if (!Number.isInteger(quantity) || quantity < 1 || quantity > 50) {
        throw apiError("Quantity must be a whole number between 1 and 50");
      }
      if (!Number.isInteger(tenureMonths) || tenureMonths < 1) {
        throw apiError("Rental length must be a positive whole number of months");
      }

      const product = await Product.findById(item.product);
      if (!product || !product.isActive) {
        throw apiError("A product in your cart is unavailable", 409);
      }
      if (!product.tenureOptions.includes(tenureMonths)) {
        throw apiError(`Invalid tenure for ${product.name}`);
      }

      // Atomic stock check + reduce, so two users can't rent the last item
      const updated = await Product.findOneAndUpdate(
        { _id: product._id, isActive: true, stock: { $gte: quantity } },
        { $inc: { stock: -quantity } },
        { new: true },
      );
      if (!updated) {
        throw apiError(`Not enough stock for ${product.name}`, 409);
      }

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
      deliveryAddress: {
        line1: deliveryAddress.line1.trim(),
        city: deliveryAddress.city.trim(),
        state:
          typeof deliveryAddress.state === "string"
            ? deliveryAddress.state.trim()
            : "",
        pincode:
          typeof deliveryAddress.pincode === "string"
            ? deliveryAddress.pincode.trim()
            : "",
      },
      totalMonthlyRent,
      totalDeposit,
    });

    res.status(201).json({ success: true, rental });
  } catch (err) {
    await Promise.all(
      reserved.map((r) =>
        Product.updateOne({ _id: r.id }, { $inc: { stock: r.qty } }),
      ),
    );
    next(err);
  }
};

export const getMyRentals = async (req, res) => {
  const filter = { user: req.user._id };
  if (req.query.status) {
    if (!RENTAL_STATUSES.includes(req.query.status)) {
      return fail(res, 400, "Rental status is invalid");
    }
    filter.status = req.query.status;
  }

  const rentals = await Rental.find(filter)
    .populate("items.product", "name images city")
    .sort("-createdAt");
  res.json({ success: true, count: rentals.length, rentals });
};

export const getRentalById = async (req, res) => {
  const rental = await Rental.findById(req.params.id)
    .populate("items.product", "name images city")
    .populate("user", "name email phone");

  if (!rental) return fail(res, 404, "Rental not found");

  const isOwner = rental.user?._id.toString() === req.user._id.toString();
  if (!isOwner && !hasRole(req.user, "admin")) {
    return fail(res, 403, "Not allowed to view this rental");
  }
  res.json({ success: true, rental });
};

export const cancelRental = async (req, res) => {
  const rental = await Rental.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id, status: "pending" },
    { $set: { status: "cancelled" } },
    { new: true },
  );
  if (!rental) {
    const existingRental = await Rental.findOne({
      _id: req.params.id,
      user: req.user._id,
    }).select("status");
    if (!existingRental) return fail(res, 404, "Rental not found");
    return fail(res, 409, "Only pending rentals can be cancelled");
  }

  await restoreStock(rental);
  res.json({ success: true, rental });
};

export const extendRental = async (req, res) => {
  const months = Number((req.body || {}).months);
  if (!Number.isInteger(months) || months < 1 || months > 24) {
    return fail(res, 400, "Provide months between 1 and 24");
  }

  const rental = await Rental.findOne({ _id: req.params.id, user: req.user._id });
  if (!rental) return fail(res, 404, "Rental not found");

  if (!["active", "extended"].includes(rental.status)) {
    return fail(res, 400, "Only active rentals can be extended");
  }

  rental.endDate = addMonths(rental.endDate, months);
  rental.status = "extended";
  rental.pickupDate = undefined;
  await rental.save();
  res.json({ success: true, rental });
};

// ---------- Admin ----------

export const getAllRentals = async (req, res) => {
  const filter = req.query.status ? { status: req.query.status } : {};
  if (req.query.status !== undefined && !RENTAL_STATUSES.includes(req.query.status)) {
    return fail(res, 400, "Rental status is invalid");
  }
  const rentals = await Rental.find(filter)
    .populate("user", "name email phone")
    .populate("items.product", "name")
    .sort("-createdAt");
  res.json({ success: true, count: rentals.length, rentals });
};

// Change the delivery or pickup date
const reschedule = async (req, res, scheduleDate) => {
  const newDate = new Date(scheduleDate);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (!scheduleDate || Number.isNaN(newDate.getTime()) || newDate < today) {
    return fail(res, 400, "Choose today or a later date");
  }

  const current = await Rental.findById(req.params.id);
  if (!current) return fail(res, 404, "Rental not found");

  if (current.status === "pending") current.deliveryDate = newDate;
  else if (["active", "extended"].includes(current.status)) current.pickupDate = newDate;
  else return fail(res, 409, "This order has nothing to schedule");

  await current.save();
  return res.json({ success: true, rental: current });
};

// Record the condition of a picked-up item
const inspect = async (req, res, inspection) => {
  const { condition, damageCharges, note } = inspection || {};
  if (!["good", "damaged"].includes(condition)) {
    return fail(res, 400, "Condition must be good or damaged");
  }

  const current = await Rental.findById(req.params.id);
  if (!current) return fail(res, 404, "Rental not found");

  const charges = condition === "damaged" ? Number(damageCharges) : 0;
  if (!Number.isFinite(charges) || charges < 0 || charges > current.totalDeposit) {
    return fail(res, 400, `Damage charge must be between 0 and ${current.totalDeposit}`);
  }

  // Matching "pending" means an item can only be inspected once
  const rental = await Rental.findOneAndUpdate(
    { _id: current._id, status: "returned", inspectionStatus: "pending" },
    {
      $set: {
        inspectionStatus: "done",
        condition,
        damageCharges: charges,
        inspectionNote: typeof note === "string" ? note.trim() : "",
        inspectedAt: new Date(),
      },
    },
    { new: true, runValidators: true },
  );
  if (!rental) return fail(res, 409, "This item is not waiting for inspection");

  // Only a good item can be rented again
  if (condition === "good") await restoreStock(rental);
  return res.json({ success: true, rental });
};

export const updateRentalStatus = async (req, res) => {
  const { status, damageCharges, pickupDate, scheduleDate, inspection } = req.body || {};

  if (scheduleDate !== undefined) return reschedule(req, res, scheduleDate);
  if (inspection !== undefined) return inspect(req, res, inspection);

  if (!["active", "returned", "cancelled"].includes(status)) {
    return fail(res, 400, "Status must be active, returned or cancelled");
  }

  const allowedPreviousStatuses =
    status === "returned" ? ["active", "extended"] : ["pending"];
  const update = { status };

  if (status === "returned") {
    const charges = damageCharges === undefined ? 0 : Number(damageCharges);
    if (!Number.isFinite(charges) || charges < 0) {
      return fail(res, 400, "Damage charges must be zero or greater");
    }
    const date = pickupDate ? new Date(pickupDate) : new Date();
    if (Number.isNaN(date.getTime())) {
      return fail(res, 400, "Pickup date is invalid");
    }
    update.pickupDate = date;
    update.damageCharges = charges;
    update.inspectionStatus = "pending";
  }

  if (status === "active") {
    const order = await Rental.findById(req.params.id).select("deliveryDate");
    const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
    if (order && order.deliveryDate.toISOString().slice(0, 10) > today) {
      return fail(res, 409, "This order cannot be marked delivered before its delivery date");
    }
  }

  const rental = await Rental.findOneAndUpdate(
    { _id: req.params.id, status: { $in: allowedPreviousStatuses } },
    { $set: update },
    { new: true, runValidators: true },
  );
  if (!rental) {
    const exists = await Rental.exists({ _id: req.params.id });
    return exists
      ? fail(res, 409, "This rental cannot move to that status")
      : fail(res, 404, "Rental not found");
  }

  if (status === "active") {
    const maxTenure = Math.max(...rental.items.map((item) => item.tenureMonths));
    rental.startDate = rental.deliveryDate;
    rental.endDate = addMonths(rental.deliveryDate, maxTenure);
    await rental.save();
  } else if (status === "cancelled") {
    await restoreStock(rental);
  }
  // Returned items go back into stock only after a "good" inspection

  res.json({ success: true, rental });
};