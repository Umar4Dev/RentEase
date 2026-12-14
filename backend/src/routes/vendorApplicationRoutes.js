import express from "express";
import {
  applyToBecomeVendor,
  getMyVendorApplication,
  getVendorApplications,
  reviewVendorApplication,
} from "../controllers/vendorApplicationController.js";
import { protect } from "../middleware/auth.js";
import { authorize } from "../middleware/role.js";

const router = express.Router();

/**
 * @swagger
 * /api/vendor-applications:
 *   post:
 *     summary: Apply for Vendor access
 *     tags: [Vendor Applications]
 *     description: Available to signed-in customers without Vendor access. A user with a pending application cannot submit another.
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/VendorApplicationInput'
 *     responses:
 *       201:
 *         description: Vendor application submitted
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/VendorApplicationResponse'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       409:
 *         $ref: '#/components/responses/Conflict'
 */
router.post("/", protect, authorize("customer"), applyToBecomeVendor);

/**
 * @swagger
 * /api/vendor-applications/me:
 *   get:
 *     summary: Get the signed-in user's latest Vendor application
 *     tags: [Vendor Applications]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Latest application, or null if none exists
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/VendorApplicationResponse'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 */
router.get("/me", protect, authorize("customer", "vendor"), getMyVendorApplication);

/**
 * @swagger
 * /api/vendor-applications:
 *   get:
 *     summary: List Vendor applications
 *     tags: [Vendor Applications]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         required: false
 *         schema:
 *           type: string
 *           enum: [pending, approved, rejected]
 *     responses:
 *       200:
 *         description: Applications, optionally filtered by status
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/VendorApplicationListResponse'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 */
router.get("/", protect, authorize("admin"), getVendorApplications);

/**
 * @swagger
 * /api/vendor-applications/{id}:
 *   patch:
 *     summary: Approve or reject a Vendor application
 *     tags: [Vendor Applications]
 *     description: Admins can review pending applications. Approval grants the applicant Vendor access.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Vendor application's MongoDB ID
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/VendorApplicationDecisionInput'
 *     responses:
 *       200:
 *         description: Application reviewed
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/VendorApplicationResponse'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       409:
 *         $ref: '#/components/responses/Conflict'
 */
router.patch(
  "/:id",
  protect,
  authorize("admin"),
  reviewVendorApplication,
);

export default router;
