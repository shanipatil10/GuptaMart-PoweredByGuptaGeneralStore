
"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import api from "@/lib/api";
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  Users,
  ChartNoAxesCombined,
  Settings,
  Menu,
  X,
  Search,
  Bell,
  ArrowUpRight,
  ArrowDownRight,
  IndianRupee,
  Clock,
  CheckCircle2,
  Truck,
  AlertTriangle,
  Leaf,
  ChevronRight,
} from "lucide-react";

const navItems = [
  { label: "Overview", href: "/admin", icon: LayoutDashboard },
  { label: "Orders", href: "/admin/orders", icon: ShoppingBag },
  { label: "Products", href: "/admin/products", icon: Package },
  { label: "Customers", href: "/admin/customers", icon: Users },
  { label: "Analytics", href: "/admin/Analytics", icon: ChartNoAxesCombined },
];

function StatusBadge({ status }) {
  const styles = {
    Pending: "bg-amber-50 text-amber-700",
    Confirmed: "bg-blue-50 text-blue-700",
    Packed: "bg-violet-50 text-violet-700",
    Delivered: "bg-emerald-50 text-emerald-700",
  };

  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-medium ${
        styles[status] || "bg-gray-100 text-gray-600"
      }`}
    >
      {status}
    </span>
  );
}

export default function AdminDashboard() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dashboardStats, setDashboardStats] = useState({
  totalOrders: 0,
  totalRevenue: 0,
  pendingOrders: 0,
});

const [recentOrders, setRecentOrders] = useState([]);
const [allOrders, setAllOrders] = useState([]);
const [allCustomers, setAllCustomers] = useState([]);
const [allProducts, setAllProducts] = useState([]);
const [totalProducts, setTotalProducts] = useState(0);
const [searchQuery, setSearchQuery] = useState("");

const [lowStockProducts, setLowStockProducts] = useState([]);

const [loading, setLoading] = useState(true);
const [error, setError] = useState("");

useEffect(() => {
    const fetchDashboardData = async () => {
        try {
            setLoading(true);
            setError("");

            const [
                statsResponse,
                ordersResponse,
                productsResponse,
                customersResponse
            ] = await Promise.all([
                api.get("/orders/admin/dashboard-stats"),
                api.get("/orders/admin/all"),
                api.get("/products"),
                api.get("/users")
            ]);

            // Dashboard Stats
            setDashboardStats(statsResponse.data.stats);

            // Recent Orders
            const orders = ordersResponse.data.orders || [];
            setAllOrders(orders);
            setRecentOrders(orders.slice(0, 4));

            // All Products
            const products = productsResponse.data.products || [];
            setAllProducts(products);

            // Total Products Count
            setTotalProducts(products.length);

            // Low Stock Products
            setLowStockProducts(
                products.filter(
                    (product) => Number(product.stock) <= 10
                )
            );

            const customers =
                customersResponse.data.users || customersResponse.data || [];
            setAllCustomers(Array.isArray(customers) ? customers : []);
        } catch (err) {
            console.error("Dashboard Fetch Error:", err);

            setError(
                err.response?.data?.message ||
                "Failed to load dashboard data"
            );

        } finally {
            setLoading(false);
        }
    };

    fetchDashboardData();

}, []);

const stats = [
  {
    title: "Total Revenue",
    value: `₹${Number(dashboardStats.totalRevenue || 0).toLocaleString("en-IN")}`,
    icon: IndianRupee,
    color: "bg-emerald-50 text-emerald-700",
  },
  {
    title: "Total Orders",
    value: Number(dashboardStats.totalOrders || 0).toLocaleString("en-IN"),
    icon: ShoppingBag,
    color: "bg-blue-50 text-blue-700",
  },
  {
    title: "Total Products",
    value: loading
    ? "..."
    : Number(totalProducts).toLocaleString("en-IN"),
    icon: Package,
    color: "bg-amber-50 text-amber-700",
  },
  {
    title: "Pending Orders",
    value: Number(dashboardStats.pendingOrders || 0).toLocaleString("en-IN"),
    icon: Clock,
    color: "bg-rose-50 text-rose-700",
  },
];

const searchResults = useMemo(() => {
  const query = searchQuery.trim().toLowerCase();
  if (!query) return [];

  const normalizedOrderId = query
    .replace(/^#?gm[- ]?/i, "")
    .replace(/^#/, "");

  const customerMatches = allCustomers
    .filter((customer) => {
      const name = String(
        customer.name || customer.full_name || ""
      ).toLowerCase();
      const email = String(customer.email || "").toLowerCase();

      return name.includes(query) || email.includes(query);
    })
    .map((customer) => ({
      id: `customer-${customer.id}`,
      title: customer.name || customer.full_name || "Customer",
      subtitle: customer.email || "No email",
      href: "/admin/customers",
      type: "Customer",
    }));

  const orderMatches = allOrders
    .filter((order) => {
      const orderId = String(order.id);
      const customerName = String(order.customer_name || "").toLowerCase();
      return (
        orderId.includes(normalizedOrderId) ||
        `gm-${String(order.id).padStart(4, "0")}`
          .toLowerCase()
          .includes(query) ||
        customerName.includes(query)
      );
    })
    .map((order) => ({
      id: `order-${order.id}`,
      title: `Order #GM-${String(order.id).padStart(4, "0")}`,
      subtitle: order.customer_name || "Customer",
      href: "/admin/orders",
      type: "Order",
    }));

  const productMatches = allProducts
    .filter((product) =>
      String(product.name || "").toLowerCase().includes(query)
    )
    .map((product) => ({
      id: `product-${product.id}`,
      title: product.name,
      subtitle: `${product.category || "Product"} · ${product.stock} in stock`,
      href: "/admin/products",
      type: "Product",
    }));

  return [...customerMatches, ...orderMatches, ...productMatches].slice(0, 8);
}, [allCustomers, allOrders, allProducts, searchQuery]);

  return (
    <div className="min-h-screen bg-[#f7f8f5] text-[#202820]">
      {/* Mobile menu overlay */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-gray-200 bg-white transition-transform duration-300 ${
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}
      >
        <div className="flex h-20 items-center justify-between border-b border-gray-100 px-6">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1e5631] text-white">
              <Leaf size={22} />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight">
                GuptaMart
              </h1>
              <p className="text-xs text-gray-500">Admin Panel</p>
            </div>
          </Link>

          <button
            onClick={() => setMobileMenuOpen(false)}
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 lg:hidden"
          >
            <X size={20} />
          </button>
        </div>

        <div className="px-4 py-6">
          <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
            Main Menu
          </p>

          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = item.label === "Overview";

              return (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${
                    active
                      ? "bg-[#eaf3eb] text-[#1e5631]"
                      : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
                  }`}
                >
                  <Icon size={19} />
                  {item.label}
                  {active && (
                    <span className="ml-auto h-2 w-2 rounded-full bg-[#1e5631]" />
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="mt-auto border-t border-gray-100 p-4">
          <Link
            href="/"
            className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-gray-500 hover:bg-gray-50"
          >
            <Settings size={19} />
            Back to Store
          </Link>

          <div className="mt-4 rounded-2xl bg-[#f3f6f0] p-4">
            <div className="flex items-center gap-2">
              <Leaf size={17} className="text-[#1e5631]" />
              <span className="text-sm font-semibold text-[#1e5631]">
                Gupta General Store
              </span>
            </div>
            <p className="mt-2 text-xs leading-5 text-gray-500">
              Manage your store, orders and products from one place.
            </p>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="min-h-screen lg:ml-64">
        {/* Topbar */}
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-gray-200 bg-white/90 px-5 backdrop-blur-md sm:px-8">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-lg p-2 text-gray-600 hover:bg-gray-100 lg:hidden"
            >
              <Menu size={22} />
            </button>

            <div>
              <p className="text-xs text-gray-400">Pages / Overview</p>
              <h2 className="text-lg font-semibold">Dashboard</h2>
            </div>
          </div>

          <div className="flex items-center gap-3 sm:gap-5">
            <div className="relative hidden md:block">
              <div className="flex items-center gap-2 rounded-xl border border-gray-200 bg-gray-50 px-3 py-2">
                <Search size={16} className="text-gray-400" />
                <input
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Name, email, order ID, product..."
                  className="w-56 bg-transparent text-sm outline-none placeholder:text-gray-400"
                />
              </div>

              {searchQuery.trim() && (
                <div className="absolute right-0 top-[calc(100%+8px)] z-50 w-[360px] overflow-hidden rounded-xl border border-gray-200 bg-white shadow-xl">
                  {searchResults.length > 0 ? (
                    searchResults.map((result) => (
                      <Link
                        key={result.id}
                        href={result.href}
                        onClick={() => setSearchQuery("")}
                        className="flex items-center justify-between gap-4 border-b border-gray-100 px-4 py-3 last:border-0 hover:bg-gray-50"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-gray-800">
                            {result.title}
                          </p>
                          <p className="truncate text-xs text-gray-400">
                            {result.subtitle}
                          </p>
                        </div>
                        <span className="rounded-full bg-[#eaf3eb] px-2 py-1 text-[10px] font-semibold text-[#1e5631]">
                          {result.type}
                        </span>
                      </Link>
                    ))
                  ) : (
                    <p className="px-4 py-5 text-center text-sm text-gray-500">
                      No matching customer, order or product.
                    </p>
                  )}
                </div>
              )}
            </div>

            <button className="relative rounded-xl border border-gray-200 p-2.5 text-gray-500 hover:bg-gray-50">
              <Bell size={19} />
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500 ring-2 ring-white" />
            </button>

            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#eaf3eb] text-sm font-bold text-[#1e5631]">
                GG
              </div>
              <div className="hidden sm:block">
                <p className="text-sm font-semibold">Store Admin</p>
                <p className="text-xs text-gray-400">Administrator</p>
              </div>
            </div>
          </div>
        </header>

        <div className="mx-auto max-w-[1500px] p-5 sm:p-8">
          {/* Welcome */}
          <section className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                Welcome back, Admin 👋
              </h1>
              <p className="mt-2 text-sm text-gray-500">
                Here&apos;s what&apos;s happening with your store today.
              </p>
            </div>

            <div className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-500">
              Sunday, 20 December 2026
            </div>
          </section>

          {/* Stats */}
          <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => {
              const Icon = stat.icon;

              return (
                <div
                  key={stat.title}
                  className="rounded-2xl border border-gray-200 bg-white p-5 transition hover:-translate-y-1 hover:shadow-md"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-500">
                        {stat.title}
                      </p>
                      <h3 className="mt-3 text-2xl font-bold tracking-tight">
                        {stat.value}
                      </h3>
                    </div>

                    <div
                      className={`flex h-11 w-11 items-center justify-center rounded-xl ${stat.color}`}
                    >
                      <Icon size={21} />
                    </div>
                  </div>

                  <div className="mt-4 text-xs text-gray-400">
                     Live data from your store
                  </div>
                </div>
              );
            })}
          </section>

          {/* Orders */}
          <section
            id="recent-orders"
            className="mt-8 overflow-hidden rounded-2xl border border-gray-200 bg-white"
          >
            <div className="flex flex-col justify-between gap-3 border-b border-gray-100 p-5 sm:flex-row sm:items-center sm:px-6">
              <div>
                <h2 className="text-lg font-bold">Recent Orders</h2>
                <p className="mt-1 text-sm text-gray-400">
                  Latest customer orders from your store
                </p>
              </div>

              <Link
                href="/admin/orders"
                className="flex items-center gap-1 text-sm font-semibold text-[#1e5631] hover:underline"
              >
                View all orders <ChevronRight size={16} />
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-left">
                <thead className="bg-gray-50">
                  <tr className="text-xs uppercase tracking-wide text-gray-400">
                    <th className="px-6 py-4 font-semibold">Order ID</th>
                    <th className="px-6 py-4 font-semibold">Customer</th>
                    <th className="px-6 py-4 font-semibold">Date</th>
                    <th className="px-6 py-4 font-semibold">Amount</th>
                    <th className="px-6 py-4 font-semibold">Status</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
  {loading ? (
    <tr>
      <td colSpan={6} className="px-6 py-8 text-center text-sm text-gray-500">
        Loading recent orders...
      </td>
    </tr>
  ) : error ? (
    <tr>
      <td colSpan={6} className="px-6 py-8 text-center text-sm text-red-500">
        {error}
      </td>
    </tr>
  ) : recentOrders.length === 0 ? (
    <tr>
      <td colSpan={6} className="px-6 py-8 text-center text-sm text-gray-500">
        No orders found.
      </td>
    </tr>
  ) : (
    recentOrders.map((order) => (
      <tr key={order.id} className="transition hover:bg-gray-50/70">
        <td className="px-6 py-4 text-sm font-semibold text-[#1e5631]">
          #GM-{String(order.id).padStart(4, "0")}
        </td>

        <td className="px-6 py-4 text-sm font-medium">
          {order.customer_name}
        </td>

        <td className="px-6 py-4 text-sm text-gray-500">
          {new Date(order.created_at).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
          })}
        </td>

        <td className="px-6 py-4 text-sm font-semibold">
          ₹{Number(order.total_amount).toLocaleString("en-IN")}
        </td>

        <td className="px-6 py-4">
          <StatusBadge status={order.order_status} />
        </td>
      </tr>
    ))
  )}
</tbody>
              </table>
            </div>
          </section>

          {/* Inventory and quick info */}
          <section className="mt-8 grid grid-cols-1 gap-6 xl:grid-cols-3">
            <div
              id="products"
              className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6 xl:col-span-2"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold">Low Stock Products</h2>
                  <p className="mt-1 text-sm text-gray-400">
                    Products that need restocking
                  </p>
                </div>

                <div className="rounded-xl bg-amber-50 p-3 text-amber-600">
                  <AlertTriangle size={21} />
                </div>
              </div>

              <div className="mt-5 space-y-3">
                {lowStockProducts.map((product) => (
                  <div
                    key={product.name}
                    className="flex items-center justify-between rounded-xl border border-gray-100 p-4"
                  >
                    <div>
                      <p className="text-sm font-semibold">{product.name}</p>
                      <p className="mt-1 text-xs text-gray-400">
                        {product.category}
                      </p>
                    </div>

                    <span className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-600">
                      {product.stock} units left
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div
              id="analytics"
              className="flex flex-col justify-between rounded-2xl bg-[#1e5631] p-6 text-white"
            >
              <div>
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/10">
                  <Truck size={24} />
                </div>

                <h2 className="mt-5 text-xl font-bold">
                  Order Management
                </h2>
                <p className="mt-2 text-sm leading-6 text-white/70">
                  Keep track of customer orders and make sure every grocery
                  delivery reaches on time.
                </p>
              </div>

              <div className="mt-8 flex items-center justify-between border-t border-white/15 pt-5">
                <div>
                  <p className="text-xs text-white/60">Orders to process</p>
                  <p className="mt-1 text-2xl font-bold">
                      {loading ? "..." : dashboardStats.pendingOrders}
                  </p>
                </div>

                <div className="rounded-xl bg-white/10 p-3">
                  <CheckCircle2 size={22} />
                </div>
              </div>
            </div>
          </section>

          <footer className="mt-8 pb-4 text-center text-xs text-gray-400">
            © 2026 GuptaMart · Gupta General Store Admin Panel
          </footer>
        </div>
      </main>
    </div>
  );
}
