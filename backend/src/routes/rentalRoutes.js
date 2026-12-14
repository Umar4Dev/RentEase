import express from "express";
import {
  createRental, getMyRentals, getRentalById, cancelRental,
  extendRental, getAllRentals, updateRentalStatus,
} from "../controllers/rentalController.js";
import { protect } from "../middleware/auth.js";
import { authorize } from "../middleware/role.js";

const router = express.Router();

router.use(protect);

/**
 * @swagger
 * /api/rentals:
 *   post:
 *     summary: Create a rental checkout
 *     tags: [Rentals]
 *     description: Rental prices and deposits are loaded from product records; client-supplied prices are ignored.
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RentalInput'
 *     responses:
 *       201:
 *         description: Rental created and stock reserved
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/RentalResponse'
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
router.post("/", authorize("customer"), createRental);

/**
 * @swagger
 * /api/rentals/my:
 *   get:
 *     summary: List the signed-in customer's rentals
 *     tags: [Rentals]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         required: false
 *         schema:
 *           type: string
 *           enum: [pending, active, returned, extended, cancelled]
 *     responses:
 *       200:
 *         description: Customer's rentals
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/RentalListResponse'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 */
router.get("/my", authorize("customer"), getMyRentals);

/**
 * @swagger
 * /api/rentals:
 *   get:
 *     summary: List rentals for Admins
 *     tags: [Rentals]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         required: false
 *         schema:
 *           type: string
 *           enum: [pending, active, returned, extended, cancelled]
 *     responses:
 *       200:
 *         description: Rentals, optionally filtered by status
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/RentalListResponse'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 */
router.get("/", authorize("admin"), getAllRentals);

/**
 * @swagger
 * /api/rentals/{id}:
 *   get:
 *     summary: Get a rental by ID
 *     tags: [Rentals]
 *     description: The customer who owns the rental and Admins can view it.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Rental's MongoDB ID
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Rental found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/RentalResponse'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
router.get("/:id", getRentalById);

/**
 * @swagger
 * /api/rentals/{id}/cancel:
 *   patch:
 *     summary: Cancel a pending rental
 *     tags: [Rentals]
 *     description: Customers may cancel only their own pending rentals.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Rental's MongoDB ID
 *         schema:
 *           type: string
 *     requestBody:
 *       required: false
 *       description: No request body is required; the controller does not read one.
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       200:
 *         description: Rental cancelled and stock restored
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/RentalResponse'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       409:
 *         $ref: '#/components/responses/Conflict'
 */
router.patch("/:id/cancel", authorize("customer"), cancelRental);

/**
 * @swagger
 * /api/rentals/{id}/cancel:
 *   put:
 *     summary: Cancel a pending rental
 *     tags: [Rentals]
 *     description: This PUT route uses the same cancellation controller as PATCH. Customers may cancel only their own pending rentals.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Rental's MongoDB ID
 *         schema:
 *           type: string
 *     requestBody:
 *       required: false
 *       description: No request body is required; the controller does not read one.
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       200:
 *         description: Rental cancelled and stock restored
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/RentalResponse'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       409:
 *         $ref: '#/components/responses/Conflict'
 */
router.put("/:id/cancel", authorize("customer"), cancelRental);

/**
 * @swagger
 * /api/rentals/{id}/extend:
 *   patch:
 *     summary: Extend an active rental
 *     tags: [Rentals]
 *     description: Customers may extend only their own active or already extended rentals.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Rental's MongoDB ID
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RentalExtensionInput'
 *     responses:
 *       200:
 *         description: Rental extended
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/RentalResponse'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
router.patch("/:id/extend", authorize("customer"), extendRental);

/**
 * @swagger
 * /api/rentals/{id}/extend:
 *   put:
 *     summary: Extend an active rental
 *     tags: [Rentals]
 *     description: This PUT route uses the same extension controller as PATCH. Customers may extend only their own active or already extended rentals.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Rental's MongoDB ID
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RentalExtensionInput'
 *     responses:
 *       200:
 *         description: Rental extended
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/RentalResponse'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
router.put("/:id/extend", authorize("customer"), extendRental);

/**
 * @swagger
 * /api/rentals/{id}/status:
 *   patch:
 *     summary: Update rental status
 *     tags: [Rentals]
 *     description: Admins can activate pending rentals, mark active or extended rentals returned, or cancel pending rentals. Damage charges and pickup date are used when marking a rental returned.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Rental's MongoDB ID
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RentalStatusInput'
 *     responses:
 *       200:
 *         description: Rental status updated
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/RentalResponse'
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
  "/:id/status",
  authorize("admin"),
  updateRentalStatus,
);

/**
 * @swagger
 * /api/rentals/{id}/status:
 *   put:
 *     summary: Update rental status
 *     tags: [Rentals]
 *     description: This PUT route uses the same status-update controller as PATCH.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Rental's MongoDB ID
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RentalStatusInput'
 *     responses:
 *       200:
 *         description: Rental status updated
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/RentalResponse'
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
router.put(
  "/:id/status",
  authorize("admin"),
  updateRentalStatus,
);

export default router;