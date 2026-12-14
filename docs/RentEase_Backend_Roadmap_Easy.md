# RentEase Backend Roadmap — Easy Version

This guide explains **what to build first**, **which API type to use**, and **which screens to connect**. Follow the steps in order.

## The simple idea

Think of the backend as one shared shop notebook:

- The **Customer** looks at products and asks to rent one.
- The **Vendor** adds products and updates delivery or return work.
- The **Admin** checks users, approves Vendors, and watches orders and problems.
- They all use the **same notebook**. Do not make three separate backends.

The flow is:

**Admin approves Vendor → Vendor adds product → Customer rents product → Vendor delivers it → Admin can monitor it**

## Four API words to know

| API type | It means | Simple example |
|---|---|---|
| `GET` | Look at or read something | Show me the products |
| `POST` | Create or send something new | Add this product to my cart |
| `PATCH` | Change something that already exists | Change this order to “delivered” |
| `DELETE` | Remove something | Remove this item from my cart |

`{id}` means “put the real item's ID here.” For example, `/products/25` means product number 25.

## Build and connect in this order

For every step: **write the API → test it → connect that step's screen → test the screen**. Do not build every API first and leave all the screen connections until the end.

### Step 0 — Set up the shared backend

This is the foundation. There is no portal screen to connect yet.

- Create the database tables for users, roles, products, orders, and rentals.
- Create the first Admin safely on the backend, not through public signup.
- Keep the three portals on one user account system. A person can be both Customer and Vendor.

**Ready to continue when:** the database works and the first Admin can sign in.

### Step 1 — Sign in and know who is signed in

Build these first, then connect the login screens.

| Type | API | Who uses it |
|---|---|---|
| `POST` | `/auth/register` | A new Customer creates an account |
| `POST` | `/auth/login` | Customer, Vendor, or Admin signs in |
| `GET` | `/auth/me` | A portal asks “Who is signed in?” |
| `POST` | `/auth/logout` | Sign out |

**Connect:** the existing login screens. Keep the Customer login design separate; connecting its API does not mean changing its screen.

**Ready to continue when:** the right user can sign in, and each portal only opens for a user with the right role.

### Step 2 — Let a Customer apply to become a Vendor

A person does **not** become a Vendor just by choosing “Vendor” on a form. They apply, and an Admin approves them.

| Type | API | Who uses it |
|---|---|---|
| `POST` | `/vendor-applications` | Customer sends an application |
| `GET` | `/vendor-applications/me` | Applicant checks their application |
| `GET` | `/admin/vendor-applications?status=pending` | Admin sees applications waiting for review |
| `PATCH` | `/admin/vendor-applications/{id}` | Admin approves or rejects an application |

When approved, add the Vendor role to the same user. Do not remove their Customer role.

**Connect:** the Customer “Apply to be a Vendor” form and the Admin application review screen.

**Ready to continue when:** an approved person can enter the Vendor portal, but a pending person cannot.

### Step 3 — Make products and show them in the shop

Build product APIs before checkout, because the Customer needs real products to rent.

| Type | API | Who uses it |
|---|---|---|
| `GET` | `/categories` | Customer and Vendor see categories |
| `GET` | `/products` | Customer browses available products |
| `GET` | `/products/{id}` | Customer opens one product |
| `GET` | `/vendor/products` | Vendor sees their own products |
| `GET` | `/admin/products` | Admin sees all products |
| `POST` | `/products` | Vendor adds a product |
| `PATCH` | `/products/{id}` | Vendor or Admin edits a product |
| `PATCH` | `/products/{id}/availability` | Vendor or Admin changes stock/availability |
| `DELETE` | `/products/{id}` | Vendor or Admin archives a product |

A product needs its name, category, photos, rental price, deposit, rental length options, and stock. Vendor A must not be able to edit Vendor B's products.

**Connect:** Vendor product list, Add Product, Edit Product, and the Customer shop/product details. Add and Edit Product should use the same form; Edit fills it with the existing product.

**Ready to continue when:** a Vendor adds a product and the same product appears in the Customer shop when published.

### Step 4 — Let the Customer rent a product

Now connect the Customer journey from the shop to rental history.

| Type | API | What happens |
|---|---|---|
| `GET` | `/me/cart` | Show the Customer's cart |
| `POST` | `/me/cart/items` | Add a product to the cart |
| `PATCH` | `/me/cart/items/{itemId}` | Change quantity or rental length |
| `DELETE` | `/me/cart/items/{itemId}` | Remove an item from the cart |
| `POST` | `/orders` | Checkout: create the order and reserve stock |
| `GET` | `/me/orders` | Show the Customer's orders |
| `GET` | `/me/rentals` | Show active and past rentals |
| `GET` | `/me/rentals/{id}` | Show one rental |
| `POST` | `/me/rentals/{id}/extension-requests` | Ask to keep a rental longer |
| `POST` | `/me/rentals/{id}/return-requests` | Ask to return a rental |
| `GET` | `/maintenance-requests` | Show the Customer's help requests |
| `POST` | `/maintenance-requests` | Ask for help with a rented product |

**Connect:** Shop → Product → Cart → Checkout → Order Confirmation → My Rentals → Maintenance/Return.

**Ready to continue when:** the order appears in both the Customer's order history and the Vendor/Admin work lists. A browser refresh must not make the order disappear.

### Step 5 — Let the Vendor do the delivery and return work

The Vendor updates the same order the Customer created. This is not a second order.

| Type | API | Who uses it |
|---|---|---|
| `GET` | `/delivery-schedules` | Vendor sees assigned deliveries/pickups; Admin can see all |
| `POST` | `/delivery-schedules` | Admin assigns a delivery or pickup to a Vendor |
| `PATCH` | `/delivery-schedules/{id}` | Vendor updates delivery/pickup progress |
| `GET` | `/maintenance-requests` | Vendor sees assigned help requests |
| `PATCH` | `/maintenance-requests/{id}` | Vendor updates the work status |
| `GET` | `/return-requests` | Vendor sees assigned returns |
| `PATCH` | `/return-requests/{id}` | Vendor records the inspection and any damage |

**Connect:** Vendor Schedules, Maintenance, Returns, and Damages screens.

**Ready to continue when:** the Customer can see the new delivery or return status on their rental.

### Step 6 — Finish the Admin management screens

Admin can see all records. Vendor and Customer users see only records they are allowed to see.

| Type | API | What Admin does |
|---|---|---|
| `GET` | `/admin/users` | Find Customers, Vendors, and Admins |
| `PATCH` | `/admin/users/{id}/status` | Activate or suspend a user |
| `PATCH` | `/admin/users/{id}/roles` | Give another user Customer, Vendor, or Admin access |
| `GET` | `/admin/orders` | Monitor all orders |
| `PATCH` | `/admin/orders/{id}/status` | Correct an allowed order status |
| `GET` | `/admin/rentals` | Monitor all rentals |
| `PATCH` | `/admin/rentals/{id}/status` | Update an allowed rental status |
| `GET` | `/admin/disputes` | See disputes and damage claims |
| `PATCH` | `/admin/disputes/{id}` | Record the decision on a dispute |
| `GET` | `/admin/service-areas` | See delivery areas |
| `POST` | `/admin/service-areas` | Add a delivery area |
| `PATCH` | `/admin/service-areas/{id}` | Change a delivery area |
| `DELETE` | `/admin/service-areas/{id}` | Remove/archive a delivery area |
| `GET` | `/admin/reports/summary` | See basic business totals |

An Admin can manage another user's roles but cannot change their own roles. The first Admin is created privately on the backend; public registration always creates a Customer.

**Connect:** Admin Users, Orders, Rentals, Disputes, Service Areas, and Reports screens.

## The whole job in one checklist

1. Make sign-in work.
2. Make Vendor applications and Admin approval work.
3. Make Vendor products appear in the Customer shop.
4. Make Customer cart, checkout, orders, and rentals work.
5. Make Vendor deliveries, maintenance, and returns work.
6. Make Admin monitoring, disputes, service areas, and reports work.

After each step, test it before starting the next one.

## Important safety rules

- The demo passwords shown in the UI are only for the demo. Do not use them for the real backend.
- The backend checks who owns each product, order, and rental. Hiding a button in the UI is not enough.
- Never let a browser choose its own role, price, or product owner.
- The Customer, Vendor, and Admin portals must show data from the same backend records.
- Payment-provider setup can be added after the basic rent-and-return flow is working.
