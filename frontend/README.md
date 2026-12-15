# RentEase Frontend

The frontend is a React app built with Vite. Its API layer is organized by backend
module so endpoint paths and request methods stay easy to find and debug.

## Run locally

1. Start the backend by following [the backend README](../backend/README.md).
2. From this folder, install dependencies once with `npm install`.
3. Set the API base URL in a local `.env` file:

   ```env
   VITE_API_URL=http://localhost:5000/api
   ```

   `VITE_API_URL` includes `/api`. Do not put private backend credentials in
   frontend environment variables; Vite variables are included in browser code.
4. Run `npm run dev`.

## Frontend structure

```text
src/
  api/
    axios.js                   Shared Axios client, auth headers, refresh handling
    modules/                   One API file per backend route module
      auth.js
      categories.js
      products.js
      rentals.js
      maintenance.js
      vendorApplications.js
      adminUsers.js
  components/                  Reusable UI grouped by portal/feature
  context/                     Shared client state and session providers
  layouts/                     Portal-level page shells
  pages/                       Screens grouped by portal and feature
  routes/                      Portal route definitions
```

Keep HTTP requests in `src/api/modules/`, grouped by the backend's `/api/...`
route prefix. Components, pages, and contexts call those module functions rather
than creating their own URL strings. API functions return the response `data`;
Axios errors pass through unchanged so callers can display the backend message
from `error.response?.data?.message`.

## First integration: sign in

```text
UserNavbar / AuthModal
  -> AuthContext.login(email, password, expectedRole)
  -> api/modules/auth.js: authApi.login()
  -> api/axios.js: shared base URL, credentials, bearer token, refresh handling
  -> POST /api/auth/login
  -> AuthContext saves token + user and updates the UI
```

On page load, `AuthContext` restores the session through
`GET /api/auth/me`. The Axios client attaches the access token to protected
requests and attempts one refresh after a protected request returns `401`.
Login errors are displayed in the modal. After successful registration, the
modal switches to the login form and shows "Registration successful!".

The public landing page loads categories from `GET /api/categories` and
products from `GET /api/products`. The rental cost estimate uses the returned
product prices and deposits; it does not invent purchase prices, customer
counts, or ratings. Other module requests run when their corresponding page or
action is used; they are not all called on the landing page. Cart add/remove
and wishlist state are browser-local because the backend has no cart or
wishlist endpoints. Adding the same product option again toggles it out of the
cart. The cart is cleared on customer logout and after successful checkout;
checkout sends its items to `POST /api/rentals`.

## API modules

All paths below are relative to `VITE_API_URL` (which ends in `/api`).
Role checks and request/response fields are enforced by the backend; see its
[API reference and setup notes](../backend/README.md).

| Frontend module | Backend paths |
|---|---|
| `api/modules/auth.js` | Register, login/logout, refresh, current profile, and password reset under `/auth/*` |
| `api/modules/categories.js` | `GET`/`POST /categories`; `PATCH`/`DELETE /categories/:id` |
| `api/modules/products.js` | Browse/detail, vendor inventory, create/update, availability, and archive under `/products/*` |
| `api/modules/rentals.js` | Checkout, customer/admin lists, detail, cancel, extend, and status under `/rentals/*` |
| `api/modules/maintenance.js` | Create, customer/admin/vendor lists, and status updates under `/maintenance/*` |
| `api/modules/vendorApplications.js` | Apply, get own application, admin list, and review under `/vendor-applications/*` |
| `api/modules/adminUsers.js` | List users and update roles/status under `/admin/users/*` |

When integrating a screen, add or reuse a function in its module, then call that
function from the page/context. Keep endpoint changes aligned with the backend
route file for that module.

The current UI integrations cover public product browsing/details, customer
checkout and rental history, maintenance requests, vendor applications and
reviews, inventory and availability, and Admin user management. Orders,
delivery schedules, return inspections, disputes, service areas, reports, and
payments remain UI-only because the backend does not expose those endpoints yet.

## Debugging API calls

1. Open browser DevTools → **Network**, then filter by `Fetch/XHR`.
2. Check the request URL, method, payload, and response status against the
   matching backend route.
3. For frontend errors, inspect `error.response?.data?.message` and
   `error.response?.status`; the API functions preserve the original Axios
   error.
4. Check backend output for controller/server errors. Confirm the API responds
   at `http://localhost:5000/api/health` and that the browser origin matches
   the backend `CLIENT_URL` configuration. Use the same frontend hostname
   consistently: `localhost` and `127.0.0.1` have separate browser storage and
   cookies, so switching between them can make an existing admin session
   appear logged out.

Run `npm run lint` and `npm run build` from this folder to validate frontend
changes.
