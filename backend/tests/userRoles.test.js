import test from "node:test";
import assert from "node:assert/strict";
import {
  getPrimaryRole,
  getUserRoles,
  hasRole,
} from "../src/utils/userRoles.js";

test("role arrays take precedence and legacy values normalize", () => {
  assert.deepEqual(getUserRoles({ roles: ["vendor"], role: "admin" }), ["vendor"]);
  assert.deepEqual(getUserRoles({ roles: ["customer", "super_admin"] }), ["user", "admin"]);
  assert.deepEqual(getUserRoles({ roles: [], role: "customer" }), ["user"]);
});

test("primary role follows admin, vendor, then user priority", () => {
  assert.equal(getPrimaryRole({ roles: ["user", "vendor", "admin"] }), "admin");
  assert.equal(getPrimaryRole({ roles: ["user", "vendor"] }), "vendor");
  assert.equal(getPrimaryRole({ roles: ["user"] }), "user");
  assert.equal(getPrimaryRole({ roles: ["invalid"] }), "user");
});

test("hasRole checks canonical roles and maps legacy role names", () => {
  assert.equal(hasRole({ roles: ["customer"] }, "user"), true);
  assert.equal(hasRole({ roles: ["super_admin"] }, "admin"), true);
  assert.equal(hasRole({ roles: ["vendor"] }, "user"), false);
});
