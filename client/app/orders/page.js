 
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import api from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

export default function OrdersPage() {
    const { user, loading: authLoading } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

 const fetchOrders = async () => {
  try {
    const response = await api.get("/orders");

    if (response.data.success) {
      setOrders(response.data.orders || []);
    } else {
      setError("Unable to fetch your orders.");
    }
  } catch (err) {
    console.error("Fetch Orders Error:", err);

    setError(
      err.response?.data?.message ||
        "Failed to load orders. Please login and try again."
    );
  } finally {
    setLoading(false);
  }
};
useEffect(() => {
  if (authLoading || !user) return;

  const loadOrders = async () => {
    try {
      const response = await api.get("/orders");

      if (response.data.success) {
        setOrders(response.data.orders || []);
      } else {
        setError("Unable to fetch your orders.");
      }
    } catch (err) {
      console.error("Fetch Orders Error:", err);

      setError(
        err.response?.data?.message ||
          "Failed to load orders. Please login and try again."
      );
    } finally {
      setLoading(false);
    }
  };

  loadOrders();
}, [authLoading, user]);

  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const formatPrice = (price) => {
    return Number(price || 0).toLocaleString("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    });
  };

  const getStatusStyle = (status) => {
    switch (status?.toLowerCase()) {
      case "delivered":
        return "bg-green-100 text-green-700";

      case "confirmed":
        return "bg-blue-100 text-blue-700";

      case "packed":
        return "bg-purple-100 text-purple-700";

      case "cancelled":
        return "bg-red-100 text-red-700";

      case "pending":
      default:
        return "bg-yellow-100 text-yellow-700";
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="mx-auto max-w-5xl">

        {/* Header */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="mb-2 text-sm font-medium text-green-700">
              Gupta General Store
            </p>

            <h1 className="text-3xl font-bold text-gray-900">
              My Orders
            </h1>

            <p className="mt-2 text-gray-500">
              View and manage your grocery orders.
            </p>
          </div>

          <Link
            href="/"
            className="rounded-lg bg-green-600 px-5 py-3 font-medium text-white transition hover:bg-green-700"
          >
            Continue Shopping
          </Link>
        </div>

        {/* Loading */}
        {loading && (
          <div className="rounded-xl bg-white p-10 text-center shadow-sm">
            <p className="text-gray-600">
              Loading your orders...
            </p>
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-6">
            <p className="font-medium text-red-700">
              {error}
            </p>

            <button
  onClick={() => {
    setError("");
    setLoading(true);
    fetchOrders();
  }}
  className="mt-4 rounded-lg bg-red-600 px-5 py-2 text-white hover:bg-red-700"
>
  Try Again
</button>
          </div>
        )}

        {/* Empty Orders */}
        {!loading && !error && orders.length === 0 && (
          <div className="rounded-xl bg-white p-10 text-center shadow-sm">
            <div className="mb-4 text-5xl">🛒</div>

            <h2 className="text-xl font-semibold text-gray-900">
              No Orders Yet
            </h2>

            <p className="mt-2 text-gray-500">
              You have not placed any orders yet.
            </p>

            <Link
              href="/"
              className="mt-6 inline-block rounded-lg bg-green-600 px-6 py-3 font-medium text-white hover:bg-green-700"
            >
              Start Shopping
            </Link>
          </div>
        )}

        {/* Orders List */}
        {!loading && !error && orders.length > 0 && (
          <div className="space-y-5">
            <p className="font-medium text-gray-600">
              {orders.length} {orders.length === 1 ? "Order" : "Orders"} Found
            </p>

            {orders.map((order) => (
              <div
                key={order.id}
                className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:shadow-md sm:p-6"
              >
                {/* Order Header */}
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="text-sm text-gray-500">
                      Order Reference
                    </p>

                    <h2 className="mt-1 text-lg font-bold text-gray-900">
                      #{order.id}
                    </h2>

                    <p className="mt-2 text-sm text-gray-500">
                      Placed on {formatDate(order.created_at)}
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-4 py-2 text-sm font-semibold ${getStatusStyle(
                      order.order_status
                    )}`}
                  >
                    {order.order_status || "Pending"}
                  </span>
                </div>

                <div className="my-5 border-t border-gray-100" />

                {/* Order Information */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <p className="text-sm text-gray-500">
                      Total Amount
                    </p>

                    <p className="mt-1 text-lg font-bold text-gray-900">
                      {formatPrice(order.total_amount)}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-500">
                      Payment Method
                    </p>

                    <p className="mt-1 font-medium text-gray-900">
                      {order.payment_method || "COD"}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-500">
                      Customer
                    </p>

                    <p className="mt-1 font-medium text-gray-900">
                      {order.customer_name || "Customer"}
                    </p>
                  </div>
                </div>

                <div className="my-5 border-t border-gray-100" />

                
                {/* View Order Details */}
                  <div className="flex justify-end">
                      <Link
                         href={`/orders/${order.id}`}
                         className="inline-flex items-center gap-2 rounded-lg bg-green-600 px-5 py-2.5 font-medium text-white transition hover:bg-green-700"
                     >
                 View Details
                         <span aria-hidden="true">→</span>
                     </Link>
                 </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </main>
  );
}
