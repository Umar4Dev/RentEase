import express from "express";
import {
  createRequest, getMyRequests, getAllRequests, updateRequestStatus,
} from "../controllers/maintenanceController.js";
import { protect } from "../middleware/auth.js";
import { authorize } from "../middleware/role.js";

const router = express.Router();

router.use(protect);

/**
 * @swagger
 * /api/maintenance:
 *   post:
 *     summary: Submit a maintenance request
 *     tags: [Maintenance]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/MaintenanceRequestInput'
 *     responses:
 *       201:
 *         description: Maintenance request created
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MaintenanceRequestResponse'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
router.post("/", authorize("customer"), createRequest);

/**
 * @swagger
 * /api/maintenance/my:
 *   get:
 *     summary: List the signed-in customer's maintenance requests
 *     tags: [Maintenance]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Customer's maintenance requests
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MaintenanceRequestListResponse'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 */
router.get("/my", authorize("customer"), getMyRequests);

/**
 * @swagger
 * /api/maintenance:
 *   get:
 *     summary: List maintenance requests visible to the signed-in Admin or Vendor
 *     tags: [Maintenance]
 *     description: Vendors only receive requests for their own products.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         required: false
 *         schema:
 *           type: string
 *           enum: [open, in-progress, resolved]
 *     responses:
 *       200:
 *         description: Visible maintenance requests
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MaintenanceRequestListResponse'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 */
router.get("/", authorize("admin", "vendor"), getAllRequests);

/**
 * @swagger
 * /api/maintenance/{id}:
 *   patch:
 *     summary: Update a maintenance request status
 *     tags: [Maintenance]
 *     description: Vendors may update requests for their own products. A resolved request cannot be reopened.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Maintenance request's MongoDB ID
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/MaintenanceStatusInput'
 *     responses:
 *       200:
 *         description: Maintenance request updated
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MaintenanceRequestResponse'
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
router.patch("/:id", authorize("admin", "vendor"), updateRequestStatus);

/**
 * @swagger
 * /api/maintenance/{id}:
 *   put:
 *     summary: Update a maintenance request status
 *     tags: [Maintenance]
 *     description: This PUT route uses the same status-update controller as PATCH.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Maintenance request's MongoDB ID
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/MaintenanceStatusInput'
 *     responses:
 *       200:
 *         description: Maintenance request updated
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MaintenanceRequestResponse'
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
router.put("/:id", authorize("admin", "vendor"), updateRequestStatus);

export default router;