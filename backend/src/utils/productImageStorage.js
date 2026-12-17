import { randomUUID } from "node:crypto";
import { mkdirSync, unlink } from "node:fs";
import { promisify } from "node:util";
import path from "node:path";
import { fileURLToPath } from "node:url";

const unlinkFile = promisify(unlink);
const uploadsDirectory = fileURLToPath(
  new URL("../../uploads/", import.meta.url),
);

mkdirSync(uploadsDirectory, { recursive: true });

const getImagePath = (image) => {
  if (typeof image !== "string" || !image.startsWith("/uploads/")) return null;
  const pathname = image.split(/[?#]/, 1)[0];
  const filename = path.basename(pathname);
  if (!filename || filename === "." || filename === "..") return null;
  return path.join(uploadsDirectory, filename);
};

export const productImageStorage = {
  uploadsDirectory,
  createFilename(originalName) {
    return `${randomUUID()}${path.extname(originalName).toLowerCase()}`;
  },
  toImageUrl(file) {
    return `/uploads/${path.basename(file.filename)}`;
  },
  normalizeImageUrl(image) {
    if (typeof image !== "string") return image;
    try {
      const pathname = new URL(image, "http://rentease.local").pathname;
      return pathname.startsWith("/uploads/") ? pathname : image;
    } catch {
      return image;
    }
  },
  async deleteFiles(images) {
    const filePaths = [...new Set(images.map(getImagePath).filter(Boolean))];
    await Promise.all(
      filePaths.map(async (filePath) => {
        try {
          await unlinkFile(filePath);
        } catch (error) {
          if (error.code !== "ENOENT") throw error;
        }
      }),
    );
  },
};
