
"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import api from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { resolveProductImage } from "@/lib/product-image";

export default function OrderDetailsPage() {
  const params = useParams();
  const orderId = params.id;

  const { user, loading: authLoading } = useAuth();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isCancelling, setIsCancelling] = useState(false);
  const [cancelMessage, setCancelMessage] = useState("");

  const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const getImageUrl = (imageUrl) => {
  if (!imageUrl) return null;

  if (imageUrl.startsWith("http://") || imageUrl.startsWith("https://")) {
    return imageUrl;
  }

  if (imageUrl.startsWith("/images/")) {
    return imageUrl;
  }

  const BASE_URL = API_URL.replace(/\/api\/?$/, "");

  return `${BASE_URL}/${imageUrl.replace(/^\/+/, "")}`;
};

  useEffect(() => {
    if (authLoading || !user || !orderId) return;

    let cancelled = false;

    const loadOrderDetails = async () => {
      try {
        const response = await api.get(`/orders/${orderId}/details`);

        if (!cancelled && response.data.success) {
          setOrder(response.data.order);
        }
      } catch (err) {
        console.error("Order Details Error:", err);

        if (!cancelled) {
          setError(
            err.response?.data?.message ||
              "Failed to load order details."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadOrderDetails();

    return () => {
      cancelled = true;
    };
  }, [authLoading, user, orderId]);

  const formatPrice = (price) => {
    return Number(price || 0).toLocaleString("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    });
  };

  const handleCancelOrder = async () => {
  const confirmed = window.confirm(
    "Are you sure you want to cancel this order?"
  );

  if (!confirmed) return;

  setIsCancelling(true);
  setCancelMessage("");

  try {
    const response = await api.patch(
      `/orders/${orderId}/cancel`
    );

    if (response.data.success) {
      setOrder((prev) => ({
        ...prev,
        order_status: "Cancelled",
      }));

      setCancelMessage("Your order has been cancelled successfully.");
    } else {
      setCancelMessage(
        response.data.message || "Unable to cancel order."
      );
    }
  } catch (err) {
    setCancelMessage(
      err.response?.data?.message ||
        "Failed to cancel order. Please try again."
    );
  } finally {
    setIsCancelling(false);
  }
};

  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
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

  if (authLoading || (loading && !error)) {
    return (
      <main className="min-h-screen bg-gray-50 px-4 py-10">
        <div className="mx-auto max-w-4xl rounded-xl bg-white p-10 text-center shadow-sm">
          <p className="text-gray-600">
            Loading order details...
          </p>
        </div>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="min-h-screen bg-gray-50 px-4 py-10">
        <div className="mx-auto max-w-4xl rounded-xl bg-white p-10 text-center shadow-sm">
          <h1 className="text-2xl font-bold text-gray-900">
            Please Login
          </h1>

          <p className="mt-3 text-gray-500">
            Login to view your order details.
          </p>

          <Link
            href="/login"
            className="mt-6 inline-block rounded-lg bg-green-600 px-6 py-3 text-white hover:bg-green-700"
          >
            Login
          </Link>
        </div>
      </main>
    );
  }

  if (error || !order) {
    return (
      <main className="min-h-screen bg-gray-50 px-4 py-10">
        <div className="mx-auto max-w-4xl rounded-xl border border-red-200 bg-red-50 p-8 text-center">
          <h1 className="text-xl font-semibold text-red-700">
            {error || "Order not found"}
          </h1>

          <Link
            href="/orders"
            className="mt-6 inline-block rounded-lg bg-green-600 px-6 py-3 text-white hover:bg-green-700"
          >
            Back to My Orders
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="mx-auto max-w-4xl">

        {/* Header */}
        <div className="mb-8">
          <Link
            href="/orders"
            className="text-sm font-medium text-green-700 hover:underline"
          >
            ← Back to My Orders
          </Link>

          <h1 className="mt-4 text-3xl font-bold text-gray-900">
            Order Details
          </h1>

          <p className="mt-2 text-gray-500">
            Order Reference #{order.id}
          </p>
        </div>

        {/* Status and Date */}
        <div className="mb-6 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4">
            {["pending", "confirmed"].includes(
  order.order_status?.toLowerCase()
) && (
  <button
    onClick={handleCancelOrder}
    disabled={isCancelling}
    className="mt-5 rounded-lg bg-red-600 px-5 py-2.5 font-medium text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
  >
    {isCancelling ? "Cancelling..." : "Cancel Order"}
  </button>
)}

{cancelMessage && (
  <p className="mt-3 text-sm text-gray-600">
    {cancelMessage}
  </p>
)}
            <div>
              <p className="text-sm text-gray-500">
                Order Placed
              </p>

              <p className="mt-1 font-semibold text-gray-900">
                {formatDate(order.created_at)}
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
        </div>

        {/* Products */}
        <div className="mb-6 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="mb-5 text-xl font-bold text-gray-900">
            Ordered Items
          </h2>

          {order.items?.length > 0 ? (
            <div className="space-y-5">
              {order.items.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-100 pb-5 last:border-0 last:pb-0"
                >
                  <div className="flex items-center gap-4">
                     <img
                       src={getImageUrl(
                            resolveProductImage({
                              name: item.name,
                              image_url: item.image_url,
      })
                               )}
                         alt={item.name}
                    className="h-16 w-16 rounded-lg border border-gray-100 object-cover"
               onError={(e) => {
                         const fallback = item.name?.toLowerCase().includes("butter")
                           ? "/images/products/Amul-Butter-100g.jpg"
                           : "/images/products/milk.png";
                         e.currentTarget.onerror = null;
                         e.currentTarget.src = fallback;
                    }}
                                />

                    <div>
                      <h3 className="font-semibold text-gray-900">
                        {item.name}
                      </h3>

                      <p className="mt-1 text-sm text-gray-500">
                        Quantity: {item.quantity}
                      </p>

                      <p className="text-sm text-gray-500">
                        Price: {formatPrice(item.price)} each
                      </p>
                    </div>
                  </div>

                  <p className="font-bold text-gray-900">
                    {formatPrice(
                      Number(item.price) * Number(item.quantity)
                    )}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500">
              No item details available.
            </p>
          )}
        </div>

        {/* Delivery Address */}
        <div className="mb-6 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-xl font-bold text-gray-900">
            Delivery Address
          </h2>

          <p className="font-semibold text-gray-900">
            {order.customer_name}
          </p>

          <p className="mt-2 text-gray-600">
            {order.address}
          </p>

          {order.landmark && (
            <p className="mt-1 text-gray-600">
              Landmark: {order.landmark}
            </p>
          )}

          <p className="mt-1 text-gray-600">
            Pincode: {order.pincode}
          </p>

          <p className="mt-2 text-gray-600">
            Phone: {order.phone}
          </p>
        </div>

        {/* Payment Summary */}
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="mb-5 text-xl font-bold text-gray-900">
            Payment Summary
          </h2>

          <div className="flex justify-between">
            <span className="text-gray-600">
              Payment Method
            </span>

            <span className="font-medium text-gray-900">
              {order.payment_method || "COD"}
            </span>
          </div>

          <div className="my-4 border-t border-gray-100" />

          <div className="flex justify-between">
            <span className="font-semibold text-gray-900">
              Total Amount
            </span>

            <span className="text-xl font-bold text-green-700">
              {formatPrice(order.total_amount)}
            </span>
          </div>
        </div>

      </div>
    </main>
  );
}
