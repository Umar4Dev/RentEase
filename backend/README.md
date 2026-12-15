# RentEase Backend

This folder contains the first APIs for the Customer, Vendor, and Admin portals. All three portals use the same database.

## Folder guide

```text
backend/
  src/
    config/        Database connection
    controllers/   What each API does
    middleware/    Sign-in and role checks
    models/        MongoDB data shapes
    routes/        API URLs and GET/POST/PATCH rules
    scripts/       One-time setup commands
    utils/         Small shared helpers
    server.js      Starts the API
  tests/           Small automated checks
```

## Start it

1. Copy `.env.example` to `.env` and set your MongoDB URL and a private `JWT_SECRET`.
2. Install packages once with `npm install`.
3. Start the API with `npm run dev`.
4. Check `http://localhost:5000/api/health`.

Password-reset links use SMTP when configured. In local development without SMTP settings, the reset link is printed in the backend terminal. Configure `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, and `EMAIL_FROM` from your mail provider for delivery to an inbox.

Public registration validates basic email syntax only; it does not check whether the inbox exists. It creates a Customer account and the user signs in separately. To promote your already registered account, set its email as `ADMIN_EMAIL` in `.env` and run `npm run seed:admin`. If the email is new, also set `ADMIN_NAME` and `ADMIN_PASSWORD`; the seed command creates that first Admin. Never use the frontend demo passwords for the real backend.

## API modules

All endpoints start with `/api`. The first path segment tells you which module handles the request:

| Module | What it handles | Main path |
|---|---|---|
| Auth (`/api/auth`) | Register, sign in, and get the signed-in profile | Customer, Vendor, Admin |
| Vendor Applications (`/api/vendor-applications`) | Apply for Vendor access and review applications | Customer, Admin |
| Categories (`/api/categories`) | Read and manage product categories | Public, Admin |
| Products (`/api/products`) | Browse products and manage inventory | Public, Vendor, Admin |
| Rentals (`/api/rentals`) | Checkout, rental history, cancellation, extension, and status | Customer, Admin |
| Maintenance (`/api/maintenance`) | Create and manage maintenance requests | Customer, Vendor, Admin |
| Admin Users (`/api/admin/users`) | List users and update account status or roles | Admin |

### Common endpoints by module

| Module | Method and endpoint | Purpose |
|---|---|---|
| Auth | `POST /api/auth/register` | Create a Customer account |
| Auth | `POST /api/auth/login` | Sign in |
| Auth | `GET /api/auth/me` | Check who is signed in |
| Vendor Applications | `POST /api/vendor-applications` | Customer applies to become a Vendor |
| Vendor Applications | `GET /api/vendor-applications/me` | Applicant checks their application |
| Vendor Applications | `GET /api/vendor-applications?status=pending` | Admin lists applications |
| Vendor Applications | `PATCH /api/vendor-applications/:id` | Admin approves or rejects |
| Categories | `GET /api/categories` | List product categories |
| Categories | `POST /api/categories` | Admin creates categories |
| Products | `GET /api/products`, `GET /api/products/:id` | Public product browsing |
| Products | `GET /api/products/mine` | Vendor lists owned products; Admin sees all |
| Products | `POST /api/products` | Vendor or Admin creates a product |
| Products | `PATCH /api/products/:id` | Vendor or Admin edits a product |
| Products | `PATCH /api/products/:id/availability` | Vendor or Admin updates stock/availability |
| Products | `DELETE /api/products/:id` | Vendor or Admin archives a product |
| Rentals | `POST /api/rentals` | Customer checks out a rental |
| Rentals | `GET /api/rentals/my` | Customer views their rentals |
| Rentals | `PATCH /api/rentals/:id/cancel` | Customer cancels a pending rental |
| Rentals | `PATCH /api/rentals/:id/extend` | Customer extends an active rental |
| Rentals | `GET /api/rentals`, `PATCH /api/rentals/:id/status` | Admin reviews and updates rentals |
| Maintenance | `POST /api/maintenance` | Customer asks for maintenance |
| Maintenance | `GET /api/maintenance/my` | Customer views their requests |
| Maintenance | `GET /api/maintenance`, `PATCH /api/maintenance/:id` | Vendor/Admin manages requests |
| Admin Users | `GET /api/admin/users` | Admin lists Customers, Vendors, and Admins |
| Admin Users | `PATCH /api/admin/users/:id/status` | Admin activates or suspends an account |
| Admin Users | `PATCH /api/admin/users/:id/roles` | Admin assigns roles to another user |

Use `GET` to read, `POST` to create, `PATCH` to change, and `DELETE` to remove/archive. A Vendor only receives or changes their own records; the server checks this even if someone changes an ID in the browser.

To make a registered user an Admin, sign in as an Admin and call:

```http
PATCH /api/admin/users/:id/roles
Authorization: Bearer <token>
Content-Type: application/json

{ "roles": ["admin"] }
```

Only `customer`, `vendor`, and `admin` are assignable roles. An Admin cannot change their own roles. A user must have an approved Vendor application before the Vendor role can be assigned.

For private APIs, send the login token in this header: `Authorization: Bearer <token>`.

This first API set does **not** yet include a saved server-side cart, separate Orders collection, delivery schedules, return inspections, disputes, service areas, reports, or payments. Checkout currently sends cart items directly to `POST /rentals`. Add those modules after this first flow is tested.

The frontend is connected to these APIs for sign-in, product browsing, vendor applications, inventory, rentals, maintenance, and Admin user management. Orders, delivery schedules, return inspections, disputes, service areas, reports, and payments do not yet have backend endpoints; their related screens remain UI-only until those APIs are implemented.

## First build order

1. Sign in and account roles.
2. Vendor application and Admin approval.
3. Product inventory and public product browsing.
4. Customer checkout and rental history.
5. Maintenance and Admin user views.

After each step, test the API and connect only the matching portal screens.
