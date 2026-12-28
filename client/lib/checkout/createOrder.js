
import { auth } from "@/lib/firebase";

export async function createOrder(orderData) {
  const user = auth.currentUser;

  if (!user) {
    throw new Error("Please login before placing your order.");
  }

  const token = await user.getIdToken();

  const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

  const response = await fetch(`${API_URL}/orders/checkout`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      customer_name: orderData.customer.name,
      phone: orderData.customer.mobile,
      address: orderData.customer.address,
      landmark: orderData.customer.landmark,
      pincode: orderData.customer.pincode,
      payment_method: "COD",
    }),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to place order.");
  }

  const order = result.order;

  return {
    id: order.id,
    placedAt: order.created_at || new Date().toISOString(),
    total: Number(order.total_amount),
    itemCount: (order.items || []).reduce(
      (sum, item) => sum + Number(item.quantity),
      0
    ),
  };
}
