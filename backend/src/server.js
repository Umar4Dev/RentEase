import dns from "node:dns";
import express from "express";
import swaggerUi from 'swagger-ui-express';
import swaggerSpec from './swagger.js';
import cors from "cors";
import dotenv from "dotenv";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import connectDB from "./config/db.js";
import { productImageStorage } from "./utils/productImageStorage.js";
import authRoutes from "./routes/authRoutes.js";
import categoryRoutes from "./routes/categoryRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import rentalRoutes from "./routes/rentalRoutes.js";
import maintenanceRoutes from "./routes/maintenanceRoutes.js";
import disputeRoutes from "./routes/disputeRoutes.js";
// import vendorApplicationRoutes from "./routes/vendorApplicationRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";

dotenv.config();
dns.setServers(["8.8.8.8", "1.1.1.1"]);

const app = express();
app.use(express.json({ limit: "1mb" }));
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  }),
);
app.use("/uploads", express.static(productImageStorage.uploadsDirectory));
app.use("/api/auth", authRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/products", productRoutes);
app.use("/api/rentals", rentalRoutes);
app.use("/api/maintenance", maintenanceRoutes);
app.use("/api/disputes", disputeRoutes);
// Vendor Applications are disabled for now; keep this mount for later restoration.
// app.use("/api/vendor-applications", vendorApplicationRoutes);
app.use("/api/admin", adminRoutes);

/**
 * @swagger
 * /api/health:
 *   get:
 *     summary: Check API health
 *     tags: [Health]
 *     responses:
 *       200:
 *         description: API is running
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/HealthResponse'
 */
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "RentEase API is running",
  });
});

app.use((req, res) => {
  res.status(404).json({ success: false, message: "API route not found" });
});

app.use((error, req, res, next) => {
  const status =
    error.statusCode ||
    error.status ||
    (error.name === "ValidationError" || error.name === "CastError"
      ? 400
      : 0) ||
    (error.code === 11000 ? 409 : 500);

  if (status >= 500) console.error(error);
  res.status(status).json({
    success: false,
    message: status >= 500 ? "Internal server error" : error.message,
  });
});

export const startServer = async () => {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is required");
  }
  await connectDB();
  const port = process.env.PORT || 5000;
  return app.listen(port, () => {
    console.log(`RentEase API listening on port ${port}`);
  });
};

const isMain =
  process.argv[1] &&
  pathToFileURL(resolve(process.argv[1])).href === import.meta.url;

if (isMain) {
  startServer().catch((error) => {
    console.error(`Unable to start RentEase API: ${error.message}`);
    process.exitCode = 1;
  });
}

export default app;
