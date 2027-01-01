import express from "express";
import {
  createDispute, getMyDisputes, getAllDisputes, updateDispute,
} from "../controllers/disputeController.js";
import { protect } from "../middleware/auth.js";
import { authorize } from "../middleware/role.js";

const router = express.Router();

router.use(protect);

router.post("/", authorize("user"), createDispute);
router.get("/my", authorize("user"), getMyDisputes);
router.get("/", authorize("admin"), getAllDisputes);
router.patch("/:id", authorize("admin"), updateDispute);

export default router;