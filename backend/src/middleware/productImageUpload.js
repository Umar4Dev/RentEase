import multer from "multer";
import path from "node:path";
import { productImageStorage } from "../utils/productImageStorage.js";

const maxImageCount = 3;
const allowedTypes = new Map([
  [".jpg", "image/jpeg"],
  [".jpeg", "image/jpeg"],
  [".png", "image/png"],
  [".webp", "image/webp"],
]);

const invalidFileType = () =>
  Object.assign(
    new Error("Only JPG, PNG, and WebP image files are allowed."),
    { statusCode: 400 },
  );

const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, callback) => {
      callback(null, productImageStorage.uploadsDirectory);
    },
    filename: (_req, file, callback) => {
      callback(null, productImageStorage.createFilename(file.originalname));
    },
  }),
  limits: {
    fileSize: 2 * 1024 * 1024,
    files: maxImageCount,
  },
  fileFilter: (_req, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();
    if (allowedTypes.get(extension) !== file.mimetype.toLowerCase()) {
      callback(invalidFileType());
      return;
    }
    callback(null, true);
  },
}).array("images", maxImageCount);

export default function productImageUpload(req, res, next) {
  upload(req, res, async (error) => {
    if (!error) {
      next();
      return;
    }

    try {
      await productImageStorage.deleteFiles(
        (req.files || []).map(productImageStorage.toImageUrl),
      );
    } catch (cleanupError) {
      next(cleanupError);
      return;
    }

    if (error.code === "LIMIT_FILE_SIZE") {
      error.message = "Each product image must be 2 MB or smaller.";
      error.statusCode = 400;
    } else if (error.code === "LIMIT_FILE_COUNT" || error.code === "LIMIT_UNEXPECTED_FILE") {
      error.message = "Upload no more than 3 image files in the images field.";
      error.statusCode = 400;
    }

    next(error);
  });
}
