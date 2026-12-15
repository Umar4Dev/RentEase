import {
  LayoutDashboard,
  Boxes,
  ClipboardList,
  RotateCcw,
  Gavel,
  Users,
  Store,
  MapPin,
  BarChart3,
  Truck,
  Wrench,
} from "lucide-react";

export const navConfig = {
  admin: {
    roleLabel: "Admin",
    items: [
      { label: "Dashboard", to: "/admin", icon: LayoutDashboard, end: true },
      { label: "Inventory", to: "/admin/inventory", icon: Boxes },
      { label: "Availability", to: "/admin/availability", icon: Boxes },
      { label: "Orders", to: "/admin/orders", icon: ClipboardList },
      { label: "Rentals", to: "/admin/rentals", icon: RotateCcw },
      { label: "Delivery & pickup", to: "/admin/deliveries", icon: Truck },
      { label: "Maintenance", to: "/admin/maintenance", icon: Wrench },
      { label: "Returns & damages", to: "/admin/returns", icon: RotateCcw },
      { label: "Disputes & claims", to: "/admin/disputes", icon: Gavel },
      { label: "Users", to: "/admin/users", icon: Users },
      { label: "Vendor applications", to: "/admin/vendor-applications", icon: Store },
      { label: "Service areas", to: "/admin/service-areas", icon: MapPin },
      { label: "Reports", to: "/admin/reports", icon: BarChart3 },
    ],
  },
  vendor: {
    roleLabel: "Vendor",
    items: [
      { label: "Dashboard", to: "/vendor", icon: LayoutDashboard, end: true },
      { label: "My products", to: "/vendor/products", icon: Boxes },
      { label: "Availability", to: "/vendor/availability", icon: Boxes },
      { label: "Delivery & pickup", to: "/vendor/schedules", icon: Truck },
      { label: "Maintenance", to: "/vendor/maintenance", icon: Wrench },
      { label: "Returns & damages", to: "/vendor/returns", icon: RotateCcw },
    ],
  },
};
