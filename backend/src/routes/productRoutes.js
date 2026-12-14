import express from "express";
import {
  getProducts,
  getProductById,
  getMyProducts,
  getMyProductById,
  createProduct,
  updateProduct,
  updateProductAvailability,
  deleteProduct,
} from "../controllers/productController.js";
import { protect } from "../middleware/auth.js";
import { authorize } from "../middleware/role.js";

const router = express.Router();

/**
 * @swagger
 * /api/products:
 *   get:
 *     summary: Browse active products
 *     tags: [Products]
 *     parameters:
 *       - in: query
 *         name: category
 *         required: false
 *         description: Category's MongoDB ID
 *         schema:
 *           type: string
 *       - in: query
 *         name: type
 *         required: false
 *         schema:
 *           type: string
 *           enum: [furniture, appliance]
 *       - in: query
 *         name: city
 *         required: false
 *         schema:
 *           type: string
 *       - in: query
 *         name: search
 *         required: false
 *         description: Product name substring, maximum 80 characters
 *         schema:
 *           type: string
 *           maxLength: 80
 *       - in: query
 *         name: minRent
 *         required: false
 *         schema:
 *           type: number
 *           minimum: 0
 *       - in: query
 *         name: maxRent
 *         required: false
 *         schema:
 *           type: number
 *           minimum: 0
 *       - in: query
 *         name: page
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *       - in: query
 *         name: limit
 *         required: false
 *         description: Maximum 100 products per page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 20
 *     responses:
 *       200:
 *         description: Paginated active products
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ProductListResponse'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 */
router.get("/", getProducts);

/**
 * @swagger
 * /api/products/mine:
 *   get:
 *     summary: List products owned by the signed-in Vendor
 *     tags: [Products]
 *     description: Admins can use this endpoint to list all products.
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Vendor's products or all products for an Admin
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ProductListResponse'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 */
router.get(
  "/mine",
  protect,
  authorize("vendor", "admin"),
  getMyProducts,
);

/**
 * @swagger
 * /api/products/mine/{id}:
 *   get:
 *     summary: Get an owned product by ID
 *     tags: [Products]
 *     description: Vendors can access their own products; Admins can access any product.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Product's MongoDB ID
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Product found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ProductResponse'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
router.get(
  "/mine/:id",
  protect,
  authorize("vendor", "admin"),
  getMyProductById,
);

/**
 * @swagger
 * /api/products/{id}:
 *   get:
 *     summary: Get an active product by ID
 *     tags: [Products]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Product's MongoDB ID
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Product found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ProductResponse'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
router.get("/:id", getProductById);

/**
 * @swagger
 * /api/products:
 *   post:
 *     summary: Create a product
 *     tags: [Products]
 *     description: Vendors become the product owner automatically. Admins must include the target Vendor's MongoDB ID in `vendor`. Product images are accepted as strings; there is no file-upload middleware.
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ProductInput'
 *     responses:
 *       201:
 *         description: Product created
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ProductResponse'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 */
router.post(
  "/",
  protect,
  authorize("vendor", "admin"),
  createProduct,
);

/**
 * @swagger
 * /api/products/{id}/availability:
 *   patch:
 *     summary: Update product stock or active status
 *     tags: [Products]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Product's MongoDB ID
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ProductAvailabilityInput'
 *     responses:
 *       200:
 *         description: Product availability updated
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ProductResponse'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
router.patch(
  "/:id/availability",
  protect,
  authorize("vendor", "admin"),
  updateProductAvailability,
);

/**
 * @swagger
 * /api/products/{id}:
 *   patch:
 *     summary: Update product fields
 *     tags: [Products]
 *     description: Vendors can update their own products; Admins can update any product.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Product's MongoDB ID
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ProductUpdateInput'
 *     responses:
 *       200:
 *         description: Product updated
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ProductResponse'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
router.patch(
  "/:id",
  protect,
  authorize("vendor", "admin"),
  updateProduct,
);

/**
 * @swagger
 * /api/products/{id}:
 *   put:
 *     summary: Update product fields
 *     tags: [Products]
 *     description: This PUT route uses the same partial-update controller as PATCH.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Product's MongoDB ID
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ProductUpdateInput'
 *     responses:
 *       200:
 *         description: Product updated
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ProductResponse'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
router.put(
  "/:id",
  protect,
  authorize("vendor", "admin"),
  updateProduct,
);

/**
 * @swagger
 * /api/products/{id}:
 *   delete:
 *     summary: Archive a product
 *     tags: [Products]
 *     description: This marks the product inactive; it does not delete the database record.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Product's MongoDB ID
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Product archived
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               required: [success, message, product]
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Product archived
 *                 product:
 *                   $ref: '#/components/schemas/Product'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
router.delete(
  "/:id",
  protect,
  authorize("vendor", "admin"),
  deleteProduct,
);

export default router;
