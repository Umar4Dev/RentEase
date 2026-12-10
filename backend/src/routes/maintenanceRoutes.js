import express from "express";
import {
  createRequest, getMyRequests, getAllRequests, updateRequestStatus,
} from "../controllers/maintenanceController.js";
import { protect } from "../middleware/auth.js";
import { authorize } from "../middleware/role.js";

const router = express.Router();

router.use(protect);

router.post("/", createRequest);
router.get("/my", getMyRequests);
router.get("/", authorize("admin", "vendor"), getAllRequests);
router.put("/:id", authorize("admin", "vendor"), updateRequestStatus);

export default router;