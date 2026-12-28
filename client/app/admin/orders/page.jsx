
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, RefreshCw, ShoppingBag } from "lucide-react";
import api from "@/lib/api";

const ORDER_STATUSES = ["Pending", "Confirmed", "Packed", "Delivered"];

function StatusBadge({ status }) {
  const styles = {
    Pending: "bg-amber-50 text-amber-700",
    Confirmed: "bg-blue-50 text-blue-700",
    Packed: "bg-violet-50 text-violet-700",
    Delivered: "bg-emerald-50 text-emerald-700",
    Cancelled: "bg-gray-100 text-gray-600",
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

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [selectedStatuses, setSelectedStatuses] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);
  const [successMessage, setSuccessMessage] = useState("");

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/orders/admin/all");

      const fetchedOrders = response.data.orders || [];

      setOrders(fetchedOrders);

      const statusMap = {};
      fetchedOrders.forEach((order) => {
        statusMap[order.id] = order.order_status;
      });

      setSelectedStatuses(statusMap);
    } catch (err) {
      console.error("Admin Orders Fetch Error:", err);

      setError(
        err.response?.data?.message || "Failed to load orders."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleStatusUpdate = async (orderId) => {
    const newStatus = selectedStatuses[orderId];

    try {
      setUpdatingId(orderId);
      setError("");
      setSuccessMessage("");

      await api.put(`/orders/${orderId}/status`, {
        order_status: newStatus,
      });

      setOrders((prevOrders) =>
        prevOrders.map((order) =>
          order.id === orderId
            ? { ...order, order_status: newStatus }
            : order
        )
      );

      setSuccessMessage(`Order #GM-${String(orderId).padStart(4, "0")} updated successfully.`);
    } catch (err) {
      console.error("Order Status Update Error:", err);

      setError(
        err.response?.data?.message ||
          "Failed to update order status."
      );

      await fetchOrders();
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <main className="min-h-screen bg-[#f7f8f5] p-5 text-[#202820] sm:p-8">
      <div className="mx-auto max-w-[1500px]">
        {/* Header */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <Link
              href="/admin"
              className="mb-4 inline-flex items-center gap-2 text-sm text-gray-500 transition hover:text-[#1e5631]"
            >
              <ArrowLeft size={16} />
              Back to Dashboard
            </Link>

            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#eaf3eb] text-[#1e5631]">
                <ShoppingBag size={23} />
              </div>

              <div>
                <h1 className="text-2xl font-bold sm:text-3xl">
                  Order Management
                </h1>
                <p className="mt-1 text-sm text-gray-500">
                  Manage customer orders and delivery status.
                </p>
              </div>
            </div>
          </div>

          <button
            onClick={fetchOrders}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-medium transition hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh Orders
          </button>
        </div>

        {/* Messages */}
        {error && (
          <div className="mb-5 rounded-xl bg-red-50 p-4 text-sm text-red-600">
            {error}
          </div>
        )}

        {successMessage && (
          <div className="mb-5 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-700">
            {successMessage}
          </div>
        )}

        {/* Orders Table */}
        <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
          <div className="flex items-center justify-between border-b border-gray-100 p-5 sm:px-6">
            <div>
              <h2 className="text-lg font-bold">All Orders</h2>
              <p className="mt-1 text-sm text-gray-400">
                {loading ? "Loading orders..." : `${orders.length} orders found`}
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left">
              <thead className="bg-gray-50">
                <tr className="text-xs uppercase tracking-wide text-gray-400">
                  <th className="px-6 py-4 font-semibold">Order ID</th>
                  <th className="px-6 py-4 font-semibold">Customer</th>
                  <th className="px-6 py-4 font-semibold">Date</th>
                  <th className="px-6 py-4 font-semibold">Amount</th>
                  <th className="px-6 py-4 font-semibold">Status</th>
                  <th className="px-6 py-4 font-semibold">Update Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {loading ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-6 py-10 text-center text-sm text-gray-500"
                    >
                      Loading orders...
                    </td>
                  </tr>
                ) : orders.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-6 py-10 text-center text-sm text-gray-500"
                    >
                      No orders found.
                    </td>
                  </tr>
                ) : (
                  orders.map((order) => (
                    <tr
                      key={order.id}
                      className="transition hover:bg-gray-50/70"
                    >
                      <td className="px-6 py-4 text-sm font-semibold text-[#1e5631]">
                        #GM-{String(order.id).padStart(4, "0")}
                      </td>

                      <td className="px-6 py-4">
                        <p className="text-sm font-medium">
                          {order.customer_name}
                        </p>
                      </td>

                      <td className="px-6 py-4 text-sm text-gray-500">
                        {new Date(order.created_at).toLocaleDateString(
                          "en-IN",
                          {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          }
                        )}
                      </td>

                      <td className="px-6 py-4 text-sm font-semibold">
                        ₹
                        {Number(order.total_amount).toLocaleString("en-IN")}
                      </td>

                      <td className="px-6 py-4">
                        <StatusBadge status={order.order_status} />
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <select
                            value={
                              selectedStatuses[order.id] ||
                              order.order_status
                            }
                            onChange={(e) =>
                              setSelectedStatuses((prev) => ({
                                ...prev,
                                [order.id]: e.target.value,
                              }))
                            }
                            disabled={
                              updatingId === order.id ||
                              order.order_status === "Cancelled"
                            }
                            className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs outline-none focus:border-[#1e5631] disabled:opacity-50"
                          >
                            {ORDER_STATUSES.map((status) => (
                              <option key={status} value={status}>
                                {status}
                              </option>
                            ))}
                          </select>

                          <button
                            onClick={() => handleStatusUpdate(order.id)}
                            disabled={
                              updatingId === order.id ||
                              selectedStatuses[order.id] ===
                                order.order_status ||
                              order.order_status === "Cancelled"
                            }
                            className="rounded-lg bg-[#1e5631] px-3 py-2 text-xs font-medium text-white transition hover:bg-[#174326] disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            {updatingId === order.id
                              ? "Saving..."
                              : "Update"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}
