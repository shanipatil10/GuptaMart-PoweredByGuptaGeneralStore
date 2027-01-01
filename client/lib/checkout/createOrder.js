
import api from "@/lib/api";

export async function createOrder(orderData) {
  const response = await api.post("/orders/checkout", {
      customer_name: orderData.customer.name,
      phone: orderData.customer.mobile,
      address: orderData.customer.address,
      landmark: orderData.customer.landmark,
      pincode: orderData.customer.pincode,
      payment_method: "COD",
  });

  const order = response.data.order;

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
