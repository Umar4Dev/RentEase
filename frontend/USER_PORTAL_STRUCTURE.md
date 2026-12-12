# User Portal - Complete Structure

## 📁 File Structure

```
src/
├── pages/
│   ├── user/
│   │   ├── Home.jsx                    ✅ Created (needs implementation)
│   │   ├── Products.jsx                ✅ Created (needs implementation)
│   │   ├── ProductDetails.jsx          ✅ Created (needs implementation)
│   │   ├── Cart.jsx                    ✅ Created (needs implementation)
│   │   ├── Checkout.jsx                ✅ Created (needs implementation)
│   │   ├── MyRentals.jsx               ✅ Created (needs implementation)
│   │   ├── RentalHistory.jsx           ✅ Created (needs implementation)
│   │   └── MaintenanceRequest.jsx      ✅ Created (needs implementation)
│   └── auth/
│       ├── Login.jsx                   ✅ Already exists
│       └── Register.jsx                ✅ Already exists
├── components/
│   └── user/
│       ├── UserNavbar.jsx              ✅ Updated with all links
│       ├── UserFooter.jsx              ✅ Already exists
│       ├── ProductCard.jsx             ✅ Already exists
│       └── CategoryCard.jsx            ✅ Already exists
├── context/
│   ├── AuthContext.jsx                 ✅ Already exists
│   └── CartContext.jsx                 ✅ Already exists
└── layouts/
    └── UserLayout.jsx                  ✅ Already exists
```

## 🛣️ Routes Configuration

### Public Routes (No Login Required)
- `/` - Home page with categories and popular products
- `/login` - User login
- `/register` - User registration
- `/shop` - Browse all products with filters
- `/products/:id` - View product details
- `/cart` - View shopping cart

### Protected Routes (Login Required)
- `/checkout` - Complete rental order
- `/my-rentals` - Manage active rentals
- `/rental-history` - View past rentals
- `/maintenance` - Request maintenance support

## ✨ Features by Page

### 1. Home (`/`)
- Browse by category (Furniture & Appliances)
- View popular products
- Quick navigation to shop

**Categories:**
- **Furniture:** Bed, Sofa, Table
- **Appliances:** Fridge, Washing Machine, TV

### 2. Products (`/shop`)
- Browse all products
- Filter by:
  - Category (Furniture/Appliances)
  - City/Location
  - Price range (monthly rent)
  - Search by name
- View product cards with:
  - Product name
  - Monthly rental price
  - Stock availability
  - Product image

### 3. Product Details (`/products/:id`)
- Display product information:
  - Name and description
  - Monthly rental price
  - Security deposit amount
  - Available rental tenure options (3, 6, 12 months)
  - Stock availability
  - Vendor information
  - City/location
- Select rental tenure
- Choose quantity
- Add to cart button

### 4. Cart (`/cart`)
- View all cart items
- Display for each item:
  - Product name
  - Selected tenure (months)
  - Quantity
  - Monthly rent
  - Security deposit
- Remove items from cart
- Update quantity (if needed)
- Calculate totals:
  - Total monthly rent
  - Total security deposit
- Proceed to checkout button
- Continue shopping link

### 5. Checkout (`/checkout`)
- Order summary (items, prices, deposits)
- Delivery date selection (today or future)
- Delivery address form:
  - Street address
  - City
  - State
  - Pincode
- Place rental order
- Clear cart after successful order
- Redirect to My Rentals

### 6. My Rentals (`/my-rentals`)
- Display active rentals with status:
  - **Pending** - Order placed, awaiting delivery
  - **Active** - Currently rented
  - **Extended** - Tenure extended
- Show rental details:
  - Product items and quantities
  - Delivery date
  - End date (for active rentals)
  - Monthly rent
  - Security deposit
  - Delivery address
- Actions:
  - Cancel pending rentals
  - Extend active rentals (add 3/6 months)
  - Request maintenance (link to maintenance page)

### 7. Rental History (`/rental-history`)
- View completed/cancelled rentals
- Filter by status (returned, cancelled)
- Display rental details:
  - Order date
  - Products rented
  - Tenure
  - Total amount paid
  - Status
- View rental details button

### 8. Maintenance Request (`/maintenance`)
- Create new maintenance request
- Form fields:
  - Select rental (from active rentals)
  - Select product (if multiple items in rental)
  - Describe issue
- View my maintenance requests
- Display request status:
  - **Open** - Request submitted
  - **In Progress** - Being worked on
  - **Resolved** - Issue fixed
- Show resolution time (if resolved)

### 9. Login (`/login`)
- Email input
- Password input
- Login button
- Link to registration
- Error handling

### 10. Register (`/register`)
- Name input
- Email input
- Password input
- Phone number (optional)
- Role selection (user/vendor) - for user portal, default to "user"
- Register button
- Link to login
- Error handling

## 🔐 Authentication Flow

1. User registers → Account created → Auto-login → Token stored
2. User logs in → Token received → Stored in localStorage
3. Protected routes check token → Redirect to login if missing
4. Navbar shows user menu when logged in
5. Logout clears token and redirects to home

## 🛒 Cart Flow

1. Browse products (public)
2. Add to cart (stored in localStorage)
3. View cart (public)
4. Checkout requires login
5. After successful order, cart is cleared

## 📦 Rental Flow

1. Place order → Status: **Pending**
2. Admin/Vendor confirms → Status: **Active** (sets start/end date)
3. User can extend → Status: **Extended**
4. Admin marks returned → Status: **Returned**
5. User can cancel (only if pending) → Status: **Cancelled**

## 🔧 Maintenance Flow

1. User has active rental
2. Request maintenance for specific product
3. Admin/Vendor updates status (open → in-progress → resolved)
4. User can view request history

## 🎨 UI Components Needed

### Reusable Components (Already Created)
- `ProductCard` - Display product preview
- `CategoryCard` - Display category with icon
- `UserNavbar` - Navigation with auth state
- `UserFooter` - Footer links

### Components to Create (Add code later)
- `RentalCard` - Display rental information
- `MaintenanceCard` - Display maintenance request
- `FilterSidebar` - Product filters (already in Products.jsx)
- `OrderSummary` - Checkout summary (already in Checkout.jsx)

## 🔗 Navigation Links

### Navbar (All Users)
- Home
- Shop
- How it works
- Cart (with badge count)

### User Menu (Logged In Users)
- My Rentals
- Rental History
- Maintenance Support
- Logout

### Mobile Menu
- Same as above, collapsed menu

## 📝 TODO: Implementation Checklist

All files are created with placeholder structure. Add implementation for:

- [ ] Home page - Fetch categories and products from API
- [ ] Products page - Implement filters and product listing
- [ ] Product Details - Fetch product, handle add to cart
- [ ] Cart - Already has UI, verify functionality
- [ ] Checkout - Implement form validation and order submission
- [ ] My Rentals - Fetch rentals, implement cancel/extend
- [ ] Rental History - Fetch completed rentals with filters
- [ ] Maintenance Request - Create form and list view
- [ ] Login - Already exists, verify API integration
- [ ] Register - Already exists, verify API integration

## 🎯 Backend API Endpoints Required

Already available in backend:
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `GET /api/categories` - List categories
- `GET /api/products` - List products (with filters)
- `GET /api/products/:id` - Get product details
- `POST /api/rentals` - Create rental order
- `GET /api/rentals/my` - Get user's rentals
- `GET /api/rentals/:id` - Get rental details
- `PUT /api/rentals/:id/cancel` - Cancel rental
- `PUT /api/rentals/:id/extend` - Extend rental
- `POST /api/maintenance` - Create maintenance request
- `GET /api/maintenance/my` - Get user's maintenance requests

All routes and structure are ready. Just implement the TODO sections in each file!
