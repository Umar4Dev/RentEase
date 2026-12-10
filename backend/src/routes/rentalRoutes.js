import express from "express";
import {
  createRental, getMyRentals, getRentalById, cancelRental,
  extendRental, getAllRentals, updateRentalStatus,
} from "../controllers/rentalController.js";
import { protect } from "../middleware/auth.js";
import { authorize } from "../middleware/role.js";

const router = express.Router();

router.use(protect);

router.post("/", createRental);
router.get("/my", getMyRentals);                                   
router.get("/", authorize("admin"), getAllRentals);
router.get("/:id", getRentalById);
router.put("/:id/cancel", cancelRental);
router.put("/:id/extend", extendRental);
router.put("/:id/status", authorize("admin"), updateRentalStatus);

export default router;