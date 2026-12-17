import assert from "node:assert/strict";
import { once } from "node:events";
import express from "express";
import { after, test } from "node:test";
import productImageUpload from "../src/middleware/productImageUpload.js";
import { productImageStorage } from "../src/utils/productImageStorage.js";

const servers = [];
after(async () => {
  await Promise.all(
    servers.map(
      (server) =>
        new Promise((resolve, reject) => {
          server.close((error) => (error ? reject(error) : resolve()));
        }),
    ),
  );
});

const startUploadServer = async () => {
  const app = express();
  app.post("/upload", productImageUpload, (req, res) => {
    res.status(201).json({
      files: req.files.map(productImageStorage.toImageUrl),
      fields: req.body,
    });
  });
  app.use((error, _req, res, _next) => {
    res.status(error.statusCode || 500).json({ message: error.message });
  });

  const server = app.listen(0, "127.0.0.1");
  servers.push(server);
  await once(server, "listening");
  return `http://127.0.0.1:${server.address().port}/upload`;
};

const postImages = async (url, files, fields = {}) => {
  const formData = new FormData();
  for (const [name, value] of Object.entries(fields)) {
    formData.append(name, value);
  }
  for (const { name, type, content } of files) {
    formData.append("images", new Blob([content], { type }), name);
  }
  return fetch(url, { method: "POST", body: formData });
};

test("product image upload saves allowed images and parses multipart fields", async () => {
  const url = await startUploadServer();
  const response = await postImages(
    url,
    [{ name: "sofa.webp", type: "image/webp", content: "image" }],
    { stock: "4", tenureOptions: "[3,6,12]" },
  );
  const body = await response.json();

  assert.equal(response.status, 201);
  assert.match(body.files[0], /^\/uploads\/.+\.webp$/);
  assert.equal(body.fields.stock, "4");
  assert.equal(body.fields.tenureOptions, "[3,6,12]");
  await productImageStorage.deleteFiles(body.files);
});

test("product image upload rejects unsupported formats and oversized files", async () => {
  const url = await startUploadServer();
  const invalidType = await postImages(url, [
    { name: "sofa.gif", type: "image/gif", content: "image" },
  ]);
  assert.equal(invalidType.status, 400);
  assert.equal(
    (await invalidType.json()).message,
    "Only JPG, PNG, and WebP image files are allowed.",
  );

  const oversized = await postImages(url, [
    {
      name: "large.png",
      type: "image/png",
      content: new Uint8Array(2 * 1024 * 1024 + 1),
    },
  ]);
  assert.equal(oversized.status, 400);
  assert.equal(
    (await oversized.json()).message,
    "Each product image must be 2 MB or smaller.",
  );
});

test("product image upload rejects more than three files", async () => {
  const url = await startUploadServer();
  const response = await postImages(
    url,
    [1, 2, 3, 4].map((number) => ({
      name: `image-${number}.jpg`,
      type: "image/jpeg",
      content: "image",
    })),
  );

  assert.equal(response.status, 400);
  assert.equal(
    (await response.json()).message,
    "Upload no more than 3 image files in the images field.",
  );
});
