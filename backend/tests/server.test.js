import test from "node:test";
import assert from "node:assert/strict";
import app from "../src/server.js";

test("health route reports that the API is running", async (t) => {
  const server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  t.after(() => new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  }));

  const response = await fetch(
    `http://127.0.0.1:${server.address().port}/api/health`,
  );
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {
    success: true,
    message: "RentEase API is running",
  });
});

test("unknown API routes return a JSON 404", async (t) => {
  const server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  t.after(() => new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  }));

  const response = await fetch(
    `http://127.0.0.1:${server.address().port}/api/not-a-route`,
  );
  assert.equal(response.status, 404);
  assert.deepEqual(await response.json(), {
    success: false,
    message: "API route not found",
  });
});

test("email verification endpoints are no longer available", async (t) => {
  const server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  t.after(() => new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  }));

  for (const route of ["/api/auth/verify-email", "/api/auth/resend-verification"]) {
    const response = await fetch(
      `http://127.0.0.1:${server.address().port}${route}`,
      { method: "POST" },
    );
    assert.equal(response.status, 404, `${route} should not be registered`);
  }
});

test("JSON parser accepts requests larger than the default 100 KB limit", async (t) => {
  const server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  t.after(() => new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  }));

  const response = await fetch(
    `http://127.0.0.1:${server.address().port}/api/not-a-route`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ image: "x".repeat(150_000) }),
    },
  );
  assert.equal(response.status, 404);
});

test("private portal APIs reject requests without a token", async (t) => {
  const server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  t.after(() => new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  }));

  const baseUrl = `http://127.0.0.1:${server.address().port}/api`;
  for (const route of [
    "/products/mine",
    "/admin/users",
  ]) {
    const response = await fetch(`${baseUrl}${route}`);
    assert.equal(response.status, 401, `${route} should require sign-in`);
  }

  const disabledVendorApplicationsResponse = await fetch(
    `${baseUrl}/vendor-applications/me`,
  );
  assert.equal(disabledVendorApplicationsResponse.status, 404);
});
