import test from "node:test";
import assert from "node:assert/strict";
import {
  getCategories,
  deleteCategory,
  updateCategory,
} from "../src/controllers/categoryController.js";
import {
  createProduct,
  getMyProducts,
  getProducts,
} from "../src/controllers/productController.js";
import Category from "../src/models/Category.js";
import Product from "../src/models/Product.js";
import User from "../src/models/User.js";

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
    skip: () => query,
    limit: () => query,
    select: () => query,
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

test("product city and category active status have safe defaults", () => {
  assert.equal(Product.schema.path("city").options.default, "Mumbai");
  assert.equal(Product.schema.path("vendor").isRequired, true);
  assert.equal(Category.schema.path("isActive").options.default, true);
});

test("Admin product creation defaults owner and city to the signed-in Admin", async (t) => {
  let createdProduct;
  stub(t, User, "findById", async () => {
    assert.fail("A Vendor lookup should not be needed when vendor is omitted");
  });
  stub(t, Category, "exists", async (filter) => {
    assert.deepEqual(filter, {
      _id: "category-1",
      isActive: { $ne: false },
    });
    return true;
  });
  stub(t, Product, "create", async (fields) => {
    createdProduct = fields;
    return fields;
  });

  const res = makeResponse();
  await createProduct(
    {
      user: { _id: "admin-1", roles: ["admin"] },
      body: {
        name: "Rental Sofa",
        category: "category-1",
        monthlyRent: 1000,
        securityDeposit: 2000,
      },
    },
    res,
  );

  assert.equal(res.statusCode, 201);
  assert.equal(createdProduct.vendor, "admin-1");
  assert.equal(createdProduct.city, "Mumbai");
});

test("Admin product list filters by status; Vendor scope is unchanged", async (t) => {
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
  await getMyProducts(
    {
      user: { _id: "vendor-1", roles: ["vendor"] },
      query: { status: "archived" },
    },
    makeResponse(),
  );

  assert.deepEqual(filters, [
    { isActive: { $ne: false } },
    { isActive: false },
    { vendor: "vendor-1" },
  ]);
});

test("public product list excludes archived products and inactive categories", async (t) => {
  let categoryFilter;
  let productFilter;
  stub(t, Category, "find", (filter) => {
    categoryFilter = filter;
    return queryFor([{ _id: "active-category" }]);
  });
  stub(t, Product, "find", (filter) => {
    productFilter = filter;
    return queryFor([]);
  });
  stub(t, Product, "countDocuments", async () => 0);

  const res = makeResponse();
  await getProducts(
    { query: { type: "furniture" } },
    res,
  );

  assert.deepEqual(categoryFilter, {
    isActive: { $ne: false },
    type: "furniture",
  });
  assert.deepEqual(productFilter, {
    isActive: { $ne: false },
    category: { $in: ["active-category"] },
  });
  assert.equal(res.body.total, 0);
});

test("category lists expose active categories publicly and all categories to Admins", async (t) => {
  const filters = [];
  stub(t, Category, "find", (filter) => {
    filters.push(filter);
    return queryFor([]);
  });

  await getCategories({ query: {} }, makeResponse());
  await getCategories(
    { query: {}, user: { _id: "admin-1", roles: ["admin"] } },
    makeResponse(),
  );

  assert.deepEqual(filters, [{ isActive: { $ne: false } }, {}]);
});

test("category status can be changed through the update controller", async (t) => {
  let update;
  const category = { _id: "category-1", isActive: false };
  stub(t, Category, "findByIdAndUpdate", async (id, fields, options) => {
    update = { id, fields, options };
    return category;
  });

  const res = makeResponse();
  await updateCategory(
    { params: { id: "category-1" }, body: { isActive: false } },
    res,
  );

  assert.deepEqual(update, {
    id: "category-1",
    fields: { isActive: false },
    options: { new: true, runValidators: true },
  });
  assert.equal(res.body.category.isActive, false);
});

test("a category with products cannot be deleted", async (t) => {
  stub(t, Category, "findById", async () => ({ _id: "category-1" }));
  stub(t, Product, "exists", async (filter) => {
    assert.deepEqual(filter, { category: "category-1" });
    return true;
  });
  stub(t, Category, "findByIdAndDelete", async () => {
    assert.fail("A category in use must not be deleted");
  });

  const res = makeResponse();
  await deleteCategory({ params: { id: "category-1" } }, res);

  assert.equal(res.statusCode, 409);
  assert.equal(res.body.success, false);
});
