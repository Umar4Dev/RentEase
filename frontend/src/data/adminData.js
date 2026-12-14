export const adminMetrics = [
  { label: "Active rentals", value: "1,482", note: "+6.4% vs last month", positive: true },
  { label: "Monthly recurring revenue", value: "₹21,48,500", note: "+8.1% vs last month", positive: true },
  { label: "Product utilization rate", value: "84.2%", note: "1,482 / 1,760 units", positive: false },
  { label: "Customer retention rate", value: "91.5%", note: "6-mo renewal avg", positive: true },
  { label: "Avg maintenance resolution", value: "28 hrs", note: "Target: under 48 hrs", positive: false },
];

export const adminRentalsData = [
  { month: "Jul", rentals: 1120 },
  { month: "Aug", rentals: 1181 },
  { month: "Sep", rentals: 1231 },
  { month: "Oct", rentals: 1313 },
  { month: "Nov", rentals: 1397 },
  { month: "Dec", rentals: 1482 },
];

export const adminRevenueData = [
  { month: "Jul", revenue: 15.8 },
  { month: "Aug", revenue: 16.9 },
  { month: "Sep", revenue: 18.1 },
  { month: "Oct", revenue: 19.3 },
  { month: "Nov", revenue: 20.4 },
  { month: "Dec", revenue: 21.5 },
];

export const adminRecentOrders = [
  { id: "RE-8419", customer: "Ananya Sharma", city: "Bengaluru", rent: "₹3,098", status: "Pending" },
  { id: "RE-8416", customer: "Rohan Kulkarni", city: "Pune", rent: "₹1,699", status: "Active" },
  { id: "RE-8411", customer: "Meera Iyer", city: "Mumbai", rent: "₹2,848", status: "Active" },
];

export const adminMaintenanceRequests = [
  {
    id: "M-402",
    item: "7kg Front-Load Washer",
    issue: "Drain filter cap stiff",
    city: "Bengaluru",
    status: "Open",
  },
  {
    id: "M-399",
    item: "260L Frost-Free Fridge",
    issue: "Upper hinge gasket",
    city: "Mumbai",
    status: "In progress",
  },
];

export const categories = [
  { id: "cat-sofa", name: "Sofa" },
  { id: "cat-fridge", name: "Fridge" },
  { id: "cat-tv", name: "TV" },
];

export const cities = ["Bengaluru", "Mumbai", "Pune"];
export const demoVendorName = "Rohan Kulkarni";

let products = [
  {
    id: "p-1",
    name: "3-Seater Linen Sofa",
    description: "Three-seater sofa with a durable linen finish.",
    vendor: demoVendorName,
    categoryId: "cat-sofa",
    category: "Sofa",
    city: "Bengaluru",
    monthlyRent: 1999,
    securityDeposit: 4000,
    tenureOptions: [3, 6, 12],
    stock: 18,
    images: [],
    isActive: true,
  },
  {
    id: "p-2",
    name: "260L Frost-Free Fridge",
    description: "Energy-efficient frost-free refrigerator.",
    vendor: "Kabir Patel",
    categoryId: "cat-fridge",
    category: "Fridge",
    city: "Mumbai",
    monthlyRent: 1099,
    securityDeposit: 2500,
    tenureOptions: [6, 12],
    stock: 3,
    images: [],
    isActive: true,
  },
  {
    id: "p-3",
    name: '43" 4K Smart LED TV',
    description: "43-inch 4K smart television.",
    vendor: demoVendorName,
    categoryId: "cat-tv",
    category: "TV",
    city: "Pune",
    monthlyRent: 1199,
    securityDeposit: 3000,
    tenureOptions: [3, 6, 12],
    stock: 0,
    images: [],
    isActive: true,
  },
];

let nextProductId = products.length + 1;

export function getProducts() {
  return products.map((product) => ({
    ...product,
    tenureOptions: [...product.tenureOptions],
    images: [...product.images],
  }));
}

export function getVendorProducts(vendorName = demoVendorName) {
  return getProducts().filter((product) => product.vendor === vendorName);
}

export function getProductById(id) {
  const product = products.find((item) => item.id === id);
  return product
    ? {
        ...product,
        tenureOptions: [...product.tenureOptions],
        images: [...product.images],
      }
    : null;
}

export function saveProduct(productData, id, vendorName) {
  const selectedCategory = categories.find((category) => category.id === productData.categoryId);
  if (!selectedCategory) {
    throw new Error("Select a valid product category.");
  }

  const product = {
    ...productData,
    category: selectedCategory.name,
    vendor: vendorName ?? products.find((item) => item.id === id)?.vendor ?? demoVendorName,
    id: id ?? `p-${nextProductId++}`,
  };
  const existingIndex = products.findIndex((item) => item.id === id);

  if (existingIndex === -1) {
    products = [...products, product];
  } else {
    products = products.map((item) => (item.id === id ? product : item));
  }

  return product;
}

export function deleteProduct(id) {
  products = products.filter((product) => product.id !== id);
  return getProducts();
}

export function updateProductAvailability(id, changes) {
  products = products.map((product) => (product.id === id ? { ...product, ...changes } : product));
  return getProducts();
}

let users = [
  { id: "U-1042", name: "Ananya Sharma", email: "ananya.sharma@example.com", phone: "+91 98765 43210", role: "Customer", city: "Bengaluru", joined: "12 Aug 2025", rentals: 4, status: "Active" },
  { id: "U-1039", name: "Rohan Kulkarni", email: "rohan.k@example.com", phone: "+91 98220 11223", role: "Vendor", city: "Pune", joined: "04 Jul 2025", rentals: 12, status: "Active" },
  { id: "U-1034", name: "Meera Iyer", email: "meera.iyer@example.com", phone: "+91 98450 22334", role: "Customer", city: "Mumbai", joined: "19 Jun 2025", rentals: 2, status: "Active" },
  { id: "U-1027", name: "Kabir Patel", email: "kabir.p@example.com", phone: "+91 99870 33445", role: "Vendor", city: "Mumbai", joined: "28 May 2025", rentals: 8, status: "Suspended" },
  { id: "U-1018", name: "Sara Khan", email: "sara.khan@example.com", phone: "+91 99000 55667", role: "Customer", city: "Bengaluru", joined: "11 Apr 2025", rentals: 6, status: "Active" },
  { id: "U-1009", name: "Dev Malhotra", email: "dev.m@example.com", phone: "+91 97654 99887", role: "Customer", city: "Pune", joined: "03 Mar 2025", rentals: 1, status: "Suspended" },
  { id: "U-1001", name: "Vikram Nair", email: "vikram.nair@example.com", phone: "+91 98100 11223", role: "Admin", city: "Bengaluru", joined: "16 Jan 2025", rentals: 0, status: "Active" },
];

export function getAdminUsers() {
  return users.map((user) => ({ ...user }));
}

export function getAdminVendors() {
  return users
    .filter((user) => user.role === "Vendor" && user.status === "Active")
    .map((user) => user.name);
}

export function updateAdminUserStatus(id, status) {
  users = users.map((user) => (user.id === id ? { ...user, status } : user));
  return getAdminUsers();
}

export function updateAdminUserRole(id, role) {
  users = users.map((user) => (user.id === id ? { ...user, role } : user));
  return getAdminUsers();
}

let orders = [
  { id: "RE-8426", customer: "Ananya Sharma", email: "ananya.sharma@example.com", product: "3-Seater Linen Sofa", city: "Bengaluru", placed: "14 Dec 2026", amount: 5997, status: "Pending" },
  { id: "RE-8422", customer: "Rohan Kulkarni", email: "rohan.k@example.com", product: "260L Frost-Free Fridge", city: "Pune", placed: "13 Dec 2026", amount: 6594, status: "Confirmed" },
  { id: "RE-8419", customer: "Meera Iyer", email: "meera.iyer@example.com", product: "43-inch 4K Smart TV", city: "Mumbai", placed: "12 Dec 2026", amount: 3597, status: "Out for delivery" },
  { id: "RE-8416", customer: "Sara Khan", email: "sara.khan@example.com", product: "Front-Load Washer", city: "Bengaluru", placed: "11 Dec 2026", amount: 4497, status: "Completed" },
  { id: "RE-8411", customer: "Dev Malhotra", email: "dev.m@example.com", product: "Queen Bed Frame", city: "Pune", placed: "10 Dec 2026", amount: 8997, status: "Cancelled" },
  { id: "RE-8408", customer: "Kabir Patel", email: "kabir.p@example.com", product: "Compact Work Desk", city: "Mumbai", placed: "09 Dec 2026", amount: 2997, status: "Confirmed" },
  { id: "RE-8402", customer: "Ananya Sharma", email: "ananya.sharma@example.com", product: "Two-Door Wardrobe", city: "Bengaluru", placed: "08 Dec 2026", amount: 5397, status: "Pending" },
];

export const orderStatuses = ["Pending", "Confirmed", "Out for delivery", "Completed", "Cancelled"];

export function getAdminOrders() {
  return orders.map((order) => ({ ...order }));
}

export function updateAdminOrderStatus(id, status) {
  orders = orders.map((order) => (order.id === id ? { ...order, status } : order));
  return getAdminOrders();
}

let rentals = [
  { id: "RN-5218", customer: "Ananya Sharma", product: "3-Seater Linen Sofa", city: "Bengaluru", started: "14 Sep 2026", due: "14 Dec 2026", monthlyRent: 1999, status: "Due soon" },
  { id: "RN-5214", customer: "Rohan Kulkarni", product: "260L Frost-Free Fridge", city: "Pune", started: "02 Nov 2026", due: "02 Feb 2027", monthlyRent: 1099, status: "Active" },
  { id: "RN-5209", customer: "Meera Iyer", product: "43-inch 4K Smart TV", city: "Mumbai", started: "20 Oct 2026", due: "20 Jan 2027", monthlyRent: 1199, status: "Active" },
  { id: "RN-5202", customer: "Sara Khan", product: "Front-Load Washer", city: "Bengaluru", started: "01 Sep 2026", due: "01 Dec 2026", monthlyRent: 1499, status: "Return requested" },
  { id: "RN-5197", customer: "Dev Malhotra", product: "Queen Bed Frame", city: "Pune", started: "18 Aug 2026", due: "18 Nov 2026", monthlyRent: 2999, status: "Returned" },
  { id: "RN-5188", customer: "Kabir Patel", product: "Compact Work Desk", city: "Mumbai", started: "05 Dec 2026", due: "05 Mar 2027", monthlyRent: 999, status: "Active" },
];

export const rentalStatuses = ["Active", "Due soon", "Return requested", "Returned"];

export function getAdminRentals() {
  return rentals.map((rental) => ({ ...rental }));
}

export function updateAdminRentalStatus(id, status) {
  rentals = rentals.map((rental) => (rental.id === id ? { ...rental, status } : rental));
  return getAdminRentals();
}

let disputes = [
  { id: "DC-208", customer: "Sara Khan", product: "Front-Load Washer", orderId: "RE-8416", issue: "Product arrived with a dent on the side panel.", reported: "13 Dec 2026", claimAmount: 4500, status: "Open" },
  { id: "DC-205", customer: "Dev Malhotra", product: "Queen Bed Frame", orderId: "RE-8411", issue: "Missing assembly hardware reported at delivery.", reported: "12 Dec 2026", claimAmount: 1200, status: "Under review" },
  { id: "DC-201", customer: "Ananya Sharma", product: "Two-Door Wardrobe", orderId: "RE-8402", issue: "Door hinge damaged during the rental period.", reported: "10 Dec 2026", claimAmount: 2800, status: "Open" },
  { id: "DC-198", customer: "Meera Iyer", product: "43-inch 4K Smart TV", orderId: "RE-8397", issue: "Screen flickers intermittently.", reported: "08 Dec 2026", claimAmount: 6000, status: "Resolved" },
  { id: "DC-193", customer: "Rohan Kulkarni", product: "260L Frost-Free Fridge", orderId: "RE-8391", issue: "Delivery packaging was damaged; item unaffected.", reported: "05 Dec 2026", claimAmount: 0, status: "Closed" },
];

export const disputeStatuses = ["Open", "Under review", "Resolved", "Closed"];

export function getAdminDisputes() {
  return disputes.map((dispute) => ({ ...dispute }));
}

export function updateAdminDisputeStatus(id, status) {
  disputes = disputes.map((dispute) => (dispute.id === id ? { ...dispute, status } : dispute));
  return getAdminDisputes();
}

let serviceAreas = [
  { id: "SA-01", city: "Bengaluru", zone: "Central Bengaluru", radius: "18 km", deliveryFee: 149, monthlyOrders: 284, status: "Active" },
  { id: "SA-02", city: "Bengaluru", zone: "Whitefield", radius: "12 km", deliveryFee: 199, monthlyOrders: 163, status: "Active" },
  { id: "SA-03", city: "Mumbai", zone: "Andheri – Bandra", radius: "16 km", deliveryFee: 179, monthlyOrders: 231, status: "Active" },
  { id: "SA-04", city: "Mumbai", zone: "Thane", radius: "14 km", deliveryFee: 229, monthlyOrders: 98, status: "Inactive" },
  { id: "SA-05", city: "Pune", zone: "Pune Central", radius: "15 km", deliveryFee: 149, monthlyOrders: 142, status: "Active" },
];

let nextServiceAreaId = serviceAreas.length + 1;

export function getAdminServiceAreas() {
  return serviceAreas.map((area) => ({ ...area }));
}

export function addAdminServiceArea(areaData) {
  const area = {
    ...areaData,
    id: `SA-${String(nextServiceAreaId++).padStart(2, "0")}`,
    monthlyOrders: 0,
    status: "Active",
  };
  serviceAreas = [...serviceAreas, area];
  return getAdminServiceAreas();
}

export function updateAdminServiceArea(id, changes) {
  serviceAreas = serviceAreas.map((area) => (area.id === id ? { ...area, ...changes } : area));
  return getAdminServiceAreas();
}

export function deleteAdminServiceArea(id) {
  serviceAreas = serviceAreas.filter((area) => area.id !== id);
  return getAdminServiceAreas();
}

export function updateAdminServiceAreaStatus(id, status) {
  serviceAreas = serviceAreas.map((area) => (area.id === id ? { ...area, status } : area));
  return getAdminServiceAreas();
}

let deliverySchedules = [
  { id: "DL-8104", type: "Delivery", customer: "Ananya Sharma", product: "3-Seater Linen Sofa", city: "Bengaluru", address: "Indiranagar", scheduledFor: "15 Dec 2026 · 10:00 AM", vendor: "Rohan Kulkarni", status: "Scheduled" },
  { id: "PK-8098", type: "Pickup", customer: "Sara Khan", product: "Front-Load Washer", city: "Bengaluru", address: "Koramangala", scheduledFor: "15 Dec 2026 · 02:00 PM", vendor: "Rohan Kulkarni", status: "Scheduled" },
  { id: "DL-8092", type: "Delivery", customer: "Meera Iyer", product: "43-inch 4K Smart TV", city: "Mumbai", address: "Powai", scheduledFor: "14 Dec 2026 · 11:30 AM", vendor: "Kabir Patel", status: "In progress" },
  { id: "PK-8086", type: "Pickup", customer: "Dev Malhotra", product: "Queen Bed Frame", city: "Pune", address: "Kothrud", scheduledFor: "14 Dec 2026 · 04:00 PM", vendor: "Kabir Patel", status: "Completed" },
  { id: "DL-8074", type: "Delivery", customer: "Rohan Kulkarni", product: "260L Frost-Free Fridge", city: "Pune", address: "Aundh", scheduledFor: "16 Dec 2026 · 09:00 AM", vendor: "Rohan Kulkarni", status: "Scheduled" },
  { id: "PK-8069", type: "Pickup", customer: "Kabir Patel", product: "Compact Work Desk", city: "Mumbai", address: "Thane", scheduledFor: "16 Dec 2026 · 01:00 PM", vendor: "Kabir Patel", status: "Delayed" },
];

let nextScheduleSequence = 8105;

export const deliveryScheduleStatuses = ["Scheduled", "In progress", "Completed", "Delayed"];

export function getDeliverySchedules(vendorName) {
  const scoped = vendorName
    ? deliverySchedules.filter((schedule) => schedule.vendor === vendorName)
    : deliverySchedules;
  return scoped.map((schedule) => ({ ...schedule }));
}

export function updateDeliveryScheduleStatus(id, status) {
  deliverySchedules = deliverySchedules.map((schedule) =>
    schedule.id === id ? { ...schedule, status } : schedule
  );
  return getDeliverySchedules();
}

export function addDeliverySchedule(scheduleData) {
  const prefix = scheduleData.type === "Pickup" ? "PK" : "DL";
  const schedule = {
    ...scheduleData,
    id: `${prefix}-${nextScheduleSequence++}`,
    status: "Scheduled",
  };
  deliverySchedules = [...deliverySchedules, schedule];
  return getDeliverySchedules();
}

let maintenanceRequests = [
  { id: "MR-402", product: "7kg Front-Load Washer", customer: "Sara Khan", city: "Bengaluru", issue: "Drain filter cap is stiff.", reported: "13 Dec 2026", priority: "High", vendor: "Rohan Kulkarni", status: "Open" },
  { id: "MR-399", product: "260L Frost-Free Fridge", customer: "Rohan Kulkarni", city: "Pune", issue: "Upper hinge gasket needs inspection.", reported: "12 Dec 2026", priority: "Medium", vendor: "Rohan Kulkarni", status: "In progress" },
  { id: "MR-394", product: "43-inch 4K Smart TV", customer: "Meera Iyer", city: "Mumbai", issue: "Intermittent screen flicker.", reported: "11 Dec 2026", priority: "High", vendor: "Kabir Patel", status: "Open" },
  { id: "MR-388", product: "3-Seater Linen Sofa", customer: "Ananya Sharma", city: "Bengaluru", issue: "Loose leg joint reported.", reported: "09 Dec 2026", priority: "Low", vendor: "Rohan Kulkarni", status: "Resolved" },
];

export const maintenanceStatuses = ["Open", "In progress", "Resolved"];

export function getMaintenanceRequests(vendorName) {
  const scoped = vendorName
    ? maintenanceRequests.filter((request) => request.vendor === vendorName)
    : maintenanceRequests;
  return scoped.map((request) => ({ ...request }));
}

export function updateMaintenanceRequestStatus(id, status) {
  maintenanceRequests = maintenanceRequests.map((request) =>
    request.id === id ? { ...request, status } : request
  );
  return getMaintenanceRequests();
}

let returnRequests = [
  { id: "RT-3018", rentalId: "RN-5202", customer: "Sara Khan", product: "Front-Load Washer", city: "Bengaluru", pickupDate: "15 Dec 2026", condition: "Inspection required", damage: "Side panel dent reported", vendor: "Rohan Kulkarni", status: "Pickup scheduled" },
  { id: "RT-3012", rentalId: "RN-5197", customer: "Dev Malhotra", product: "Queen Bed Frame", city: "Pune", pickupDate: "14 Dec 2026", condition: "Minor wear", damage: "No new damage", vendor: "Kabir Patel", status: "Under inspection" },
  { id: "RT-3004", rentalId: "RN-5182", customer: "Meera Iyer", product: "43-inch 4K Smart TV", city: "Mumbai", pickupDate: "13 Dec 2026", condition: "Good", damage: "None reported", vendor: "Kabir Patel", status: "Completed" },
  { id: "RT-2997", rentalId: "RN-5176", customer: "Ananya Sharma", product: "Two-Door Wardrobe", city: "Bengaluru", pickupDate: "17 Dec 2026", condition: "Not inspected", damage: "Hinge damage claimed", vendor: "Rohan Kulkarni", status: "Pickup scheduled" },
];

export const returnStatuses = ["Pickup scheduled", "Under inspection", "Damage reported", "Completed"];

export function getReturnRequests(vendorName) {
  const scoped = vendorName
    ? returnRequests.filter((request) => request.vendor === vendorName)
    : returnRequests;
  return scoped.map((request) => ({ ...request }));
}

export function updateReturnRequestStatus(id, status) {
  returnRequests = returnRequests.map((request) =>
    request.id === id ? { ...request, status } : request
  );
  return getReturnRequests();
}
