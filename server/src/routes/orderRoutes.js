const verifyToken = require("../middleware/authMiddleware");
const express = require("express");

const {
    getAllOrders,
    getOrders,
    getOrderById,
    createOrder,
    addOrderItem,
    getOrderItems,
    getOrderDetails,
    updateOrderStatus,
    checkout,
    getAdminDashboardStats,
    getMonthlyRevenue,
    getTopSellingProducts,
    getOrdersByStatus,
    getCustomerOrders,
    cancelMyOrder,
} = require("../controllers/orderController");

const router = express.Router();

router.get("/", verifyToken, getOrders);

router.post("/checkout", verifyToken, checkout);
//router.post("/", createOrder);

//router.post("/items", addOrderItem);
router.get("/:orderId/items", verifyToken, getOrderItems);

router.get("/:id/details", verifyToken, getOrderDetails);
router.put("/:id/status", verifyToken, updateOrderStatus);
router.patch("/:id/cancel", verifyToken, cancelMyOrder);

router.get("/admin/all", verifyToken, getAllOrders);
router.get("/admin/dashboard-stats", verifyToken, getAdminDashboardStats);
router.get(
    "/admin/monthly-revenue",
    verifyToken,
    getMonthlyRevenue
);
router.get(
    "/admin/top-selling-products",
    verifyToken,
    getTopSellingProducts
);
router.get(
    "/admin/orders-by-status",
    verifyToken,
    getOrdersByStatus
);
router.get(
    "/admin/customer/:userId",
    verifyToken,
    getCustomerOrders
);
router.get("/:id", verifyToken, getOrderById);
module.exports = router;