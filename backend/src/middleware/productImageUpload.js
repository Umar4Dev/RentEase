
import multer from "multer";
import { CloudinaryStorage } from "multer-storage-cloudinary";
import cloudinary from "../config/cloudinary.js";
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

const storage = new CloudinaryStorage({
  cloudinary,
  params: async (_req, file) => ({
    folder: "rentease/products",
    public_id: productImageStorage.createFilename(file.originalname).replace(/\.[^.]+$/, ""),
    allowed_formats: ["jpg", "jpeg", "png", "webp"],
    resource_type: "image",
  }),
});

const upload = multer({
  storage,
  limits: {
    fileSize: 2 * 1024 * 1024,
    files: maxImageCount,
  },
  fileFilter: (_req, file, callback) => {
    const extension = file.originalname
      .slice(file.originalname.lastIndexOf("."))
      .toLowerCase();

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
      await productImageStorage.deleteUploadedFiles(req.files || []);
    } catch (cleanupError) {
      next(cleanupError);
      return;
    }

    if (error.code === "LIMIT_FILE_SIZE") {
      error.message = "Each product image must be 2 MB or smaller.";
      error.statusCode = 400;
    } else if (
      error.code === "LIMIT_FILE_COUNT" ||
      error.code === "LIMIT_UNEXPECTED_FILE"
    ) {
      error.message = "Upload no more than 3 image files in the images field.";
      error.statusCode = 400;
    }

    next(error);
  });
}
