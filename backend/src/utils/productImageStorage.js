import { randomUUID } from "node:crypto";
import { mkdirSync, unlink } from "node:fs";
import { promisify } from "node:util";
import path from "node:path";
import { fileURLToPath } from "node:url";
import cloudinary from "../config/cloudinary.js";

const unlinkFile = promisify(unlink);

const uploadsDirectory = fileURLToPath(
  new URL("../../uploads/", import.meta.url),
);

mkdirSync(uploadsDirectory, { recursive: true });

const BASE_URL = (process.env.BASE_URL || "").replace(/\/+$/, "");

const getImagePath = (image) => {
  if (typeof image !== "string" || !image.startsWith("/uploads/")) {
    return null;
  }

  const pathname = image.split(/[?#]/, 1)[0];
  const filename = path.basename(pathname);

  if (!filename || filename === "." || filename === "..") {
    return null;
  }

  return path.join(uploadsDirectory, filename);
};

async function deleteCloudinaryImages(publicIds) {
  const ids = [...new Set(publicIds.filter(Boolean))];

  await Promise.all(
    ids.map((publicId) => cloudinary.uploader.destroy(publicId)),
  );
}

async function deleteLocalImages(images) {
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
}

export const productImageStorage = {
  uploadsDirectory,

  createFilename(originalName) {
    return `${randomUUID()}${path.extname(originalName).toLowerCase()}`;
  },

  // Cloudinary returns the image URL in file.path.
  toImageUrl(file) {
    return file.path;
  },

  // CloudinaryStorage returns the public ID in file.filename.
  toPublicId(file) {
    return file.filename;
  },

  getFullImageUrl(image) {
    if (typeof image !== "string" || !image) return "";

    if (/^https?:\/\//i.test(image)) return image;

    const normalized = this.normalizeImageUrl(image);

    return BASE_URL ? `${BASE_URL}${normalized}` : normalized;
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

  async deleteFiles(images = [], publicIds = []) {
    await Promise.all([
      deleteLocalImages(images),
      deleteCloudinaryImages(publicIds),
    ]);
  },

  async deleteUploadedFiles(files = []) {
    const publicIds = files
      .map((file) => this.toPublicId(file))
      .filter(Boolean);

    await deleteCloudinaryImages(publicIds);
  },
};
