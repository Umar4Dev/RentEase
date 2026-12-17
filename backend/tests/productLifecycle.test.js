import test from "node:test";
import assert from "node:assert/strict";
import {
  deleteProduct,
  getMyProducts,
  updateProduct,
} from "../src/controllers/productController.js";
import Product from "../src/models/Product.js";
import Rental from "../src/models/Rental.js";
import { productImageStorage } from "../src/utils/productImageStorage.js";

const stub = (t, target, key, value) => {
  const original = target[key];
  target[key] = value;
  t.after(() => {
    target[key] = original;
  });
};

const queryFor = (value) => {
  const query = {
    populate: () => query,
    sort: () => query,
    then: (resolve, reject) => Promise.resolve(value).then(resolve, reject),
  };
  return query;
};

const makeResponse = () => ({
  statusCode: 200,
  body: null,
  status(code) {
    this.statusCode = code;
    return this;
  },
  json(body) {
    this.body = body;
    return this;
  },
});

test("Admin product list selects active by default and supports archived status", async (t) => {
  const filters = [];
  stub(t, Product, "find", (filter) => {
    filters.push(filter);
    return queryFor([]);
  });

  await getMyProducts(
    { user: { _id: "admin-1", roles: ["admin"] }, query: {} },
    makeResponse(),
  );
  await getMyProducts(
    {
      user: { _id: "admin-1", roles: ["admin"] },
      query: { status: "archived" },
    },
    makeResponse(),
  );

  assert.deepEqual(filters, [
    { isActive: { $ne: false } },
    { isActive: false },
  ]);
});

test("PATCH product updates allow boolean archive and restore values only", async (t) => {
  let saveCount = 0;
  const product = {
    _id: "product-1",
    vendor: "vendor-1",
    isActive: true,
    save: async () => {
      saveCount += 1;
    },
  };
  stub(t, Product, "findById", async () => product);
  const user = { _id: "admin-1", roles: ["admin"] };

  const archiveResponse = makeResponse();
  await updateProduct(
    { params: { id: "product-1" }, user, body: { isActive: false } },
    archiveResponse,
  );
  assert.equal(archiveResponse.body.product.isActive, false);

  const restoreResponse = makeResponse();
  await updateProduct(
    { params: { id: "product-1" }, user, body: { isActive: true } },
    restoreResponse,
  );
  assert.equal(restoreResponse.body.product.isActive, true);

  const invalidResponse = makeResponse();
  await updateProduct(
    { params: { id: "product-1" }, user, body: { isActive: "false" } },
    invalidResponse,
  );
  assert.equal(invalidResponse.statusCode, 400);
  assert.equal(saveCount, 2);
});

test("PATCH parses multipart product fields and preserves the requested image order", async (t) => {
  const product = {
    _id: "product-1",
    vendor: "vendor-1",
    images: ["/uploads/existing.png"],
    save: async () => {},
  };
  stub(t, Product, "findById", async () => product);
  const response = makeResponse();

  await updateProduct(
    {
      params: { id: "product-1" },
      user: { _id: "admin-1", roles: ["admin"] },
      body: {
        monthlyRent: "89.5",
        securityDeposit: "200",
        stock: "4",
        tenureOptions: "[3,6,12]",
        isActive: "true",
        imageOrder: JSON.stringify([
          { type: "new", index: 0 },
          { type: "existing", url: "http://localhost:5000/uploads/existing.png" },
        ]),
      },
      files: [{ filename: "uploaded.png" }],
      is: () => "multipart/form-data",
    },
    response,
  );

  assert.equal(response.statusCode, 200);
  assert.equal(product.monthlyRent, 89.5);
  assert.equal(product.securityDeposit, 200);
  assert.equal(product.stock, 4);
  assert.deepEqual(product.tenureOptions, [3, 6, 12]);
  assert.equal(product.isActive, true);
  assert.deepEqual(product.images, [
    productImageStorage.toImageUrl({ filename: "uploaded.png" }),
    "/uploads/existing.png",
  ]);
});

test("DELETE refuses products with rental history using the specified message", async (t) => {
  const product = { _id: "product-1", vendor: "vendor-1" };
  stub(t, Product, "findById", async () => product);
  stub(t, Rental, "exists", async (filter) => {
    assert.deepEqual(filter, { "items.product": "product-1" });
    return true;
  });
  stub(t, Product, "findByIdAndDelete", async () => {
    assert.fail("Products with rental history must not be deleted");
  });

  const res = makeResponse();
  await deleteProduct(
    {
      params: { id: "product-1" },
      user: { _id: "admin-1", roles: ["admin"] },
    },
    res,
  );

  assert.equal(res.statusCode, 409);
  assert.equal(
    res.body.message,
    "This product has rental history. Archive it instead.",
  );
});

test("DELETE permanently removes a product without rental history", async (t) => {
  const product = { _id: "product-1", vendor: "vendor-1" };
  let deletedId;
  stub(t, Product, "findById", async () => product);
  stub(t, Rental, "exists", async () => null);
  stub(t, Product, "findByIdAndDelete", async (id) => {
    deletedId = id;
    return product;
  });

  const res = makeResponse();
  await deleteProduct(
    {
      params: { id: "product-1" },
      user: { _id: "admin-1", roles: ["admin"] },
    },
    res,
  );

  assert.equal(deletedId, "product-1");
  assert.equal(res.body.message, "Product permanently deleted");
});
