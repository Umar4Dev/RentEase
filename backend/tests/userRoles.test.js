import test from "node:test";
import assert from "node:assert/strict";
import { getUserRoles, hasRole } from "../src/utils/userRoles.js";

test("legacy customer and vendor roles stay compatible", () => {
  assert.deepEqual(getUserRoles({ role: "user" }), ["customer"]);
  assert.deepEqual(getUserRoles({ role: "vendor" }), ["customer", "vendor"]);
});

test("previously seeded elevated accounts are normalized to the Admin role", () => {
  assert.deepEqual(
    getUserRoles({ roles: ["admin", "super_admin"] }),
    ["admin"],
  );
  assert.equal(hasRole({ roles: ["super_admin"] }, "admin"), true);
  assert.equal(hasRole({ roles: ["super_admin"] }, "super_admin"), false);
});

test("explicit Customer, Vendor, and Admin roles are preserved", () => {
  assert.deepEqual(
    getUserRoles({ roles: ["customer", "vendor", "admin"] }),
    ["customer", "vendor", "admin"],
  );
  assert.equal(hasRole({ roles: ["customer", "vendor"] }, "vendor"), true);
});
