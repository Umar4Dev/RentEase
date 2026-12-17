import test from "node:test";
import assert from "node:assert/strict";
import jwt from "jsonwebtoken";
import {
  forgotPassword,
  login,
  logout,
  refresh,
  register,
  resetPassword,
} from "../src/controllers/authController.js";
import {
  updateUserRoles,
  updateUserStatus,
} from "../src/controllers/adminController.js";
import { protect } from "../src/middleware/auth.js";
import AuditLog from "../src/models/AuditLog.js";
import RefreshSession from "../src/models/RefreshSession.js";
import User from "../src/models/User.js";
import { emailProvider } from "../src/services/emailProvider.js";
import { hashToken } from "../src/utils/authTokens.js";
import swaggerSpec from "../src/swagger.js";

const originalJwtSecret = process.env.JWT_SECRET;
process.env.JWT_SECRET = "auth-flow-tests-secret";

test.after(() => {
  if (originalJwtSecret === undefined) delete process.env.JWT_SECRET;
  else process.env.JWT_SECRET = originalJwtSecret;
});

const stub = (t, target, key, value) => {
  const original = target[key];
  target[key] = value;
  t.after(() => {
    target[key] = original;
  });
};

const queryFor = (value) => ({
  select: async () => value,
  then: (resolve, reject) => Promise.resolve(value).then(resolve, reject),
});

const makeResponse = () => ({
  statusCode: 200,
  body: null,
  cookieValue: null,
  cookieCleared: false,
  status(code) {
    this.statusCode = code;
    return this;
  },
  json(body) {
    this.body = body;
    return this;
  },
  cookie(_name, value) {
    this.cookieValue = value;
    return this;
  },
  clearCookie() {
    this.cookieCleared = true;
    return this;
  },
});

const makeUser = (overrides = {}) => ({
  _id: "user-1",
  name: "Test User",
  email: "test@example.com",
  roles: ["user"],
  role: "user",
  status: "active",
  matchPassword: async (password) => password === "valid-password",
  save: async () => {},
  ...overrides,
});

test("registration creates an account without a verification token or login session", async (t) => {
  let createdUser;
  stub(t, User, "findOne", async () => null);
  stub(t, User, "create", async (data) => {
    createdUser = makeUser(data);
    return createdUser;
  });
  stub(t, RefreshSession, "create", async () => {
    assert.fail("Registration should not create a login session");
  });

  const res = makeResponse();
  await register(
    {
      body: {
        name: "Test User",
        email: "TEST@example.com",
        password: "valid-password",
      },
    },
    res,
  );

  assert.equal(res.statusCode, 201);
  assert.equal(res.body.success, true);
  assert.equal(res.body.message, "Registration successful!");
  assert.equal(res.body.token, undefined);
  assert.equal(createdUser.email, "test@example.com");
  assert.equal(createdUser.emailVerificationTokenHash, undefined);
});

test("registration and login reject malformed email addresses", async (t) => {
  stub(t, User, "findOne", async () => {
    assert.fail("Malformed email should be rejected before lookup");
  });
  const registrationResponse = makeResponse();
  await register(
    {
      body: {
        name: "Test User",
        email: "not-an-email",
        password: "valid-password",
      },
    },
    registrationResponse,
  );
  assert.equal(registrationResponse.statusCode, 400);

  const loginResponse = makeResponse();
  await login(
    { body: { email: "not-an-email", password: "valid-password" } },
    loginResponse,
  );
  assert.equal(loginResponse.statusCode, 400);
});

test("login ignores legacy verification state and blocks suspended users", async (t) => {
  let user = makeUser({ emailVerified: false });
  stub(t, User, "findOne", () => queryFor(user));
  stub(t, RefreshSession, "create", async () => ({ _id: "session-1" }));

  const loginResponse = makeResponse();
  await login(
    { body: { email: user.email, password: "valid-password" } },
    loginResponse,
  );
  assert.equal(loginResponse.statusCode, 200);
  assert.equal(loginResponse.body.success, true);
  assert.equal(loginResponse.body.user.emailVerified, undefined);

  user = makeUser({ status: "suspended", emailVerified: false });
  const suspendedResponse = makeResponse();
  await login(
    { body: { email: user.email, password: "valid-password" } },
    suspendedResponse,
  );
  assert.equal(suspendedResponse.statusCode, 403);
  assert.match(suspendedResponse.body.message, /suspended/i);
});

test("login issues a short-lived access token and stores a refresh-token hash", async (t) => {
  const user = makeUser();
  let sessionData;
  stub(t, User, "findOne", () => queryFor(user));
  stub(t, RefreshSession, "create", async (data) => {
    sessionData = data;
    return { _id: "session-1" };
  });

  const res = makeResponse();
  await login({ body: { email: user.email, password: "valid-password" } }, res);

  const decoded = jwt.verify(res.body.token, process.env.JWT_SECRET);
  assert.equal(decoded.id, user._id);
  assert.equal(decoded.sid, "session-1");
  assert.ok(decoded.exp - decoded.iat <= 15 * 60);
  assert.equal(sessionData.user, user._id);
  assert.equal(sessionData.refreshTokenHash.length, 64);
  assert.notEqual(sessionData.refreshTokenHash, res.cookieValue);
  assert.equal(res.body.user.status, "active");
  assert.equal(res.body.user.emailVerified, undefined);
});

test("refresh rotates its token and rejects suspended users", async (t) => {
  const session = {
    _id: "session-1",
    user: "user-1",
    save: async () => {},
  };
  let currentUser = makeUser({ status: "active" });
  let rotatedUpdate;
  stub(t, RefreshSession, "findOne", async () => session);
  stub(t, User, "findById", async () => currentUser);
  stub(t, RefreshSession, "findOneAndUpdate", async (_query, update) => {
    rotatedUpdate = update;
    return { _id: "session-1" };
  });

  const res = makeResponse();
  await refresh(
    { headers: { cookie: "renteaseRefreshToken=old-refresh-token" } },
    res,
  );
  assert.equal(res.statusCode, 200);
  assert.equal(rotatedUpdate.$set.refreshTokenHash.length, 64);
  assert.notEqual(rotatedUpdate.$set.refreshTokenHash, "old-refresh-token");
  assert.equal(jwt.verify(res.body.token, process.env.JWT_SECRET).sid, "session-1");

  currentUser = makeUser({ status: "suspended" });
  const blockedResponse = makeResponse();
  await refresh(
    { headers: { cookie: "renteaseRefreshToken=old-refresh-token" } },
    blockedResponse,
  );
  assert.equal(blockedResponse.statusCode, 403);
  assert.equal(blockedResponse.cookieCleared, true);
});

test("protected requests require an active session and check current user status", async (t) => {
  const token = jwt.sign(
    { id: "user-1", sid: "session-1" },
    process.env.JWT_SECRET,
    { expiresIn: "15m" },
  );
  let currentSession = { _id: "session-1" };
  let currentUser = makeUser({
    roles: ["user", "admin"],
    role: "admin",
    emailVerified: false,
  });
  stub(t, RefreshSession, "findOne", async () => currentSession);
  stub(t, User, "findById", async () => currentUser);

  const res = makeResponse();
  let nextCalled = false;
  let authenticatedUser;
  const request = { headers: { authorization: `Bearer ${token}` } };
  await protect(
    request,
    res,
    () => {
      nextCalled = true;
      authenticatedUser = request.user;
    },
  );
  assert.equal(res.statusCode, 200);
  assert.equal(nextCalled, true);
  assert.deepEqual(authenticatedUser.roles, ["user", "admin"]);
  assert.equal(jwt.verify(token, process.env.JWT_SECRET).roles, undefined);

  currentUser = makeUser({ status: "suspended" });
  nextCalled = false;
  const suspendedResponse = makeResponse();
  await protect(
    { headers: { authorization: `Bearer ${token}` } },
    suspendedResponse,
    () => {
      nextCalled = true;
    },
  );
  assert.equal(suspendedResponse.statusCode, 403);
  assert.equal(nextCalled, false);

  currentSession = null;
  const revokedResponse = makeResponse();
  await protect(
    { headers: { authorization: `Bearer ${token}` } },
    revokedResponse,
    () => {
      nextCalled = true;
    },
  );
  assert.equal(revokedResponse.statusCode, 401);
  assert.equal(nextCalled, false);
});

test("logout revokes the token session and clears the refresh cookie", async (t) => {
  const token = jwt.sign(
    { id: "user-1", sid: "session-1" },
    process.env.JWT_SECRET,
    { expiresIn: "-1s" },
  );
  let revokedIds;
  stub(t, RefreshSession, "findOne", () => queryFor(null));
  stub(t, RefreshSession, "updateMany", async (criteria) => {
    revokedIds = criteria._id.$in;
  });

  const res = makeResponse();
  await logout(
    { headers: { authorization: `Bearer ${token}` } },
    res,
  );

  assert.deepEqual(revokedIds, ["session-1"]);
  assert.equal(res.cookieCleared, true);
  assert.equal(res.body.success, true);
});

test("password reset revokes refresh sessions before saving the new password", async (t) => {
  const user = makeUser({
    passwordResetTokenHash: hashToken("reset-me"),
    passwordResetExpiresAt: new Date(Date.now() + 60_000),
  });
  let revokedFor;
  let lookup;
  stub(t, User, "findOne", (criteria) => {
    lookup = criteria;
    return queryFor(user);
  });
  stub(t, RefreshSession, "updateMany", async (criteria) => {
    revokedFor = criteria.user;
  });

  const res = makeResponse();
  await resetPassword(
    { body: { token: "reset-me", password: "new-password" } },
    res,
  );

  assert.equal(lookup.passwordResetTokenHash, hashToken("reset-me"));
  assert.equal(revokedFor, user._id);
  assert.equal(user.password, "new-password");
  assert.equal(user.passwordResetTokenHash, undefined);
  assert.equal(res.cookieCleared, true);
  assert.equal(res.statusCode, 200);
});

test("forgot password sends a reset link without checking inbox existence", async (t) => {
  const user = makeUser();
  let sentEmail;
  stub(t, User, "findOne", () => queryFor(user));
  stub(t, emailProvider, "send", async (email) => {
    sentEmail = email;
  });

  const res = makeResponse();
  await forgotPassword({ body: { email: user.email } }, res);

  const token = new URL(sentEmail.url).searchParams.get("token");
  assert.match(sentEmail.url, /\/reset-password\?token=/);
  assert.equal(user.passwordResetTokenHash, hashToken(token));
  assert.equal(res.statusCode, 200);
});

test("password recovery returns a generic message for unknown accounts", async (t) => {
  stub(t, User, "findOne", async () => null);
  const forgotResponse = makeResponse();

  await forgotPassword(
    { body: { email: "missing@example.com" } },
    forgotResponse,
  );

  assert.equal(forgotResponse.statusCode, 200);
  assert.match(forgotResponse.body.message, /if the account exists/i);
});

test("Swagger includes active auth flows at their mounted API paths", () => {
  for (const path of [
    "/api/auth/logout",
    "/api/auth/refresh",
    "/api/auth/forgot-password",
    "/api/auth/reset-password",
  ]) {
    assert.ok(swaggerSpec.paths[path]?.post, `${path} should be documented`);
  }
  assert.equal(swaggerSpec.paths["/api/auth/verify-email"], undefined);
  assert.equal(swaggerSpec.paths["/api/auth/resend-verification"], undefined);
  assert.equal(swaggerSpec.paths["/api/vendor-applications"], undefined);
  assert.equal(swaggerSpec.components.schemas.VendorApplicationInput, undefined);
  assert.deepEqual(swaggerSpec.components.securitySchemes.bearerAuth, {
    type: "http",
    scheme: "bearer",
    bearerFormat: "JWT",
  });
});

test("admin role and status changes create audit records", async (t) => {
  const target = makeUser({ _id: "target-1" });
  const actor = { _id: "admin-1" };
  const auditRecords = [];
  stub(t, User, "findById", async () => target);
  stub(t, AuditLog, "create", async (record) => {
    auditRecords.push(record);
  });
  const rolesResponse = makeResponse();
  await updateUserRoles(
    { body: { roles: ["admin"] }, params: { id: target._id }, user: actor },
    rolesResponse,
  );
  assert.equal(rolesResponse.statusCode, 200);
  assert.equal(auditRecords[0].action, "user.roles.changed");
  assert.deepEqual(auditRecords[0].before.roles, ["user"]);
  assert.deepEqual(auditRecords[0].after.roles, ["admin"]);

  const vendorRoleResponse = makeResponse();
  await updateUserRoles(
    { body: { roles: ["vendor"] }, params: { id: target._id }, user: actor },
    vendorRoleResponse,
  );
  assert.equal(vendorRoleResponse.statusCode, 400);
  assert.deepEqual(target.roles, ["admin"]);

  target.status = "active";
  const statusResponse = makeResponse();
  await updateUserStatus(
    { body: { status: "suspended" }, params: { id: target._id }, user: actor },
    statusResponse,
  );
  assert.equal(statusResponse.statusCode, 200);
  assert.equal(auditRecords[1].action, "user.status.changed");
  assert.deepEqual(auditRecords[1].before, { status: "active" });
  assert.deepEqual(auditRecords[1].after, { status: "suspended" });
  assert.equal(auditRecords[1].actor, actor._id);
  assert.equal(auditRecords[1].target, target._id);
});
