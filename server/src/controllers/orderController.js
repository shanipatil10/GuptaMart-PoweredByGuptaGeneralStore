const orderService = require("../services/orderService");
const db = require("../config/db");

// GET ALL ORDERS
// GET MY ORDERS
const getOrders = async (req, res) => {
    try {
        const firebaseUid = req.user.uid;

        // Find MySQL user using Firebase UID
        const [users] = await db.query(
            `SELECT id FROM users WHERE firebase_uid = ?`,
            [firebaseUid]
        );

        if (users.length === 0) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        const userId = users[0].id;

        // Get only this user's orders
        const orders = await orderService.getOrdersByUserId(userId);

        res.status(200).json({
            success: true,
            count: orders.length,
            orders
        });

    } catch (error) {
        console.error("Get Orders Error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch orders"
        });
    }
};


 // GET CUSTOMER ORDERS (ADMIN)
const getCustomerOrders = async (req, res) => {
    try {
        const { userId } = req.params;

        // Verify admin role
        const firebaseUid = req.user.uid;

        const [users] = await db.query(
            `SELECT role
             FROM users
             WHERE firebase_uid = ?`,
            [firebaseUid]
        );

        if (users.length === 0 || users[0].role !== "admin") {
            return res.status(403).json({
                success: false,
                message: "Admin access required."
            });
        }

        // Check customer exists
        const [customers] = await db.query(
            `SELECT id, name, email
             FROM users
             WHERE id = ?`,
            [userId]
        );

        if (customers.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Customer not found."
            });
        }

        // Fetch customer's orders
        const orders =
            await orderService.getOrdersByUserId(userId);

        return res.status(200).json({
            success: true,
            customer: customers[0],
            count: orders.length,
            orders
        });

    } catch (error) {
        console.error("Get Customer Orders Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch customer orders."
        });
    }
};

// get all orders for admin
const getAllOrders = async (req, res) => {
    try {
        const firebaseUid = req.user.uid;

        // Verify admin role
        const [users] = await db.query(
            `SELECT role
             FROM users
             WHERE firebase_uid = ?`,
            [firebaseUid]
        );

        if (users.length === 0) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        if (users[0].role !== "admin") {
            return res.status(403).json({
                success: false,
                message: "Admin access required"
            });
        }

        // Fetch all customer orders
        const orders = await orderService.getAllOrders();

        return res.status(200).json({
            success: true,
            count: orders.length,
            orders
        });

    } catch (error) {
        console.error("Get All Orders Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch all orders"
        });
    }
};


// GET ORDER BY ID
const getOrderById = async (req, res) => {
    try {
        const firebaseUid = req.user.uid;
        const orderId = req.params.id;

        const [users] = await db.query(
            `SELECT id FROM users WHERE firebase_uid = ?`,
            [firebaseUid]
        );

        if (users.length === 0) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        const userId = users[0].id;

        const order = await orderService.getOrderByIdForUser(
            orderId,
            userId
        );

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found"
            });
        }

        res.status(200).json({
            success: true,
            order
        });

    } catch (error) {
        console.error("Get Order Error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch order"
        });
    }
};

const getOrderByIdForUser = async (orderId, userId) => {
    const [rows] = await db.query(
        `SELECT *
         FROM orders
         WHERE id = ?
         AND user_id = ?`,
        [orderId, userId]
    );

    return rows[0];
};

// CREATE ORDER
const createOrder = async (req, res) => {
    try {
        const order = await orderService.createOrder(req.body);

        res.status(201).json({
            success: true,
            message: "Order created successfully",
            order
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Failed to create order"
        });
    }
};

// ADD ORDER ITEM
const addOrderItem = async (req, res) => {
    try {
        const orderItemId = await orderService.addOrderItem(req.body);

        res.status(201).json({
            success: true,
            message: "Order item added successfully",
            orderItemId
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Failed to add order item"
        });
    }
};

// GET ORDER ITEMS
const getOrderItems = async (req, res) => {
    try {
        const firebaseUid = req.user.uid;
        const orderId = req.params.orderId;

        const [users] = await db.query(
            `SELECT id FROM users WHERE firebase_uid = ?`,
            [firebaseUid]
        );

        if (users.length === 0) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        const userId = users[0].id;

        const order = await orderService.getOrderByIdForUser(
            orderId,
            userId
        );

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found"
            });
        }

        const items = await orderService.getOrderItems(orderId);

        res.status(200).json({
            success: true,
            items
        });

    } catch (error) {
        console.error("Get Order Items Error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch order items"
        });
    }
};

// GET ORDER DETAILS
const getOrderDetails = async (req, res) => {
    try {
        const firebaseUid = req.user.uid;
        const orderId = req.params.id;

        const [users] = await db.query(
            `SELECT id FROM users WHERE firebase_uid = ?`,
            [firebaseUid]
        );

        if (users.length === 0) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        const userId = users[0].id;

        const order = await orderService.getOrderDetailsForUser(
            orderId,
            userId
        );

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found"
            });
        }

        res.status(200).json({
            success: true,
            order
        });

    } catch (error) {
        console.error("Get Order Details Error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch order details"
        });
    }
};

// UPDATE ORDER STATUS

const updateOrderStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { order_status } = req.body;

        const userUid = req.user.uid;

        // Get user role
        const [users] = await db.query(
            `SELECT id, role
             FROM users
             WHERE firebase_uid = ?`,
            [userUid]
        );

        if (users.length === 0 || users[0].role !== "admin") {
            return res.status(403).json({
                success: false,
                message: "Access denied. Admin only."
            });
        }

        const allowedStatuses = [
            "Pending",
            "Confirmed",
            "Packed",
            "Delivered",
            "Cancelled"
        ];

        if (!allowedStatuses.includes(order_status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid order status."
            });
        }

        const updatedOrder =
            await orderService.updateOrderStatus(
                id,
                order_status
            );

        if (!updatedOrder) {
            return res.status(404).json({
                success: false,
                message: "Order not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Order status updated successfully.",
            order: updatedOrder
        });

    } catch (error) {

       if (
    error.message ===
    "Cancelled orders cannot be reactivated." ||
    error.message ===
    "Delivered orders cannot be cancelled." ||
    error.message.startsWith(
        "Invalid order status transition:"
    )
) {
    return res.status(400).json({
        success: false,
        message: error.message
    });
}
         {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        console.error("Update Order Status Controller Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error."
        });
    }
};

// CANCEL MY ORDER
const cancelMyOrder = async (req, res) => {
    try {
        const { id } = req.params;
        const firebaseUid = req.user.uid;

        // Find MySQL user using Firebase UID
        const [users] = await db.query(
            `SELECT id FROM users
             WHERE firebase_uid = ?`,
            [firebaseUid]
        );

        if (users.length === 0) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        const userId = users[0].id;

        // Cancel order through service
        const cancelledOrder = await orderService.cancelOrderForUser(
            id,
            userId
        );

        if (!cancelledOrder) {
            return res.status(404).json({
                success: false,
                message: "Order not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Order cancelled successfully.",
            order: cancelledOrder
        });

    } catch (error) {
        if (error.message.startsWith("Order cannot be cancelled")) {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        console.error("Cancel My Order Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error."
        });
    }
};


// CHECKOUT
// CHECKOUT
const checkout = async (req, res) => {
    try {
        const firebaseUid = req.user.uid;

        const {
            customer_name,
            phone,
            address,
            landmark,
            pincode,
            payment_method
        } = req.body;

        // Input validation

if (!customer_name || !customer_name.trim()) {
    return res.status(400).json({
        success: false,
        message: "Customer name is required"
    });
}

if (!phone || !/^\d{10}$/.test(phone)) {
    return res.status(400).json({
        success: false,
        message: "Valid 10-digit phone number is required"
    });
}

if (!address || !address.trim()) {
    return res.status(400).json({
        success: false,
        message: "Address is required"
    });
}

if (!pincode || !/^\d{6}$/.test(pincode)) {
    return res.status(400).json({
        success: false,
        message: "Valid 6-digit pincode is required"
    });
}

if (payment_method !== "COD") {
    return res.status(400).json({
        success: false,
        message: "Only COD payment is currently supported"
    });
}

        // Find MySQL user using Firebase UID
        const [users] = await db.query(
            `SELECT id FROM users WHERE firebase_uid = ?`,
            [firebaseUid]
        );

        if (users.length === 0) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        const userId = users[0].id;

        // Prepare order data
        const orderData = {
            user_id: userId,
            customer_name,
            phone,
            address,
            landmark,
            pincode,
            payment_method
        };

        const order = await orderService.checkout(orderData);

        if (!order) {
            return res.status(400).json({
                success: false,
                message: "Cart is empty"
            });
        }

        if (order.stockError) {
            return res.status(400).json({
                success: false,
                message: "Insufficient stock",
                productId: order.productId,
                requested: order.requested,
                available: order.available
            });
        }

        return res.status(201).json({
            success: true,
            message: "Order placed successfully",
            order
        });

    } catch (error) {
        console.error("Checkout Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to place order"
        });
    }
};
// GET ADMIN DASHBOARD STATS
const getAdminDashboardStats = async (req, res) => {
    try {
        const firebaseUid = req.user.uid;

        // Verify admin role
        const [users] = await db.query(
            `SELECT role
             FROM users
             WHERE firebase_uid = ?`,
            [firebaseUid]
        );

        if (users.length === 0) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        if (users[0].role !== "admin") {
            return res.status(403).json({
                success: false,
                message: "Admin access required"
            });
        }

        const stats = await orderService.getAdminDashboardStats();

        return res.status(200).json({
            success: true,
            stats
        });

    } catch (error) {
        console.error("Admin Dashboard Stats Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch dashboard stats"
        });
    }
};


 // GET MONTHLY REVENUE ANALYTICS
const getMonthlyRevenue = async (req, res) => {
    try {
        const firebaseUid = req.user.uid;

        // Verify admin role
        const [users] = await db.query(
            `SELECT role
             FROM users
             WHERE firebase_uid = ?`,
            [firebaseUid]
        );

        if (users.length === 0) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        if (users[0].role !== "admin") {
            return res.status(403).json({
                success: false,
                message: "Admin access required"
            });
        }

        // Fetch monthly revenue analytics
        const monthlyRevenue =
            await orderService.getMonthlyRevenue();

        return res.status(200).json({
            success: true,
            count: monthlyRevenue.length,
            monthlyRevenue
        });

    } catch (error) {
        console.error("Monthly Revenue Analytics Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch monthly revenue analytics"
        });
    }
};


 // GET TOP SELLING PRODUCTS
const getTopSellingProducts = async (req, res) => {
    try {
        const firebaseUid = req.user.uid;

        // Verify admin role
        const [users] = await db.query(
            `SELECT role
             FROM users
             WHERE firebase_uid = ?`,
            [firebaseUid]
        );

        if (users.length === 0) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        if (users[0].role !== "admin") {
            return res.status(403).json({
                success: false,
                message: "Admin access required"
            });
        }

        // Fetch top selling products
        const products =
            await orderService.getTopSellingProducts();

        return res.status(200).json({
            success: true,
            count: products.length,
            products
        });

    } catch (error) {
        console.error("Top Selling Products Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch top selling products"
        });
    }
};

// GET ORDERS BY STATUS
const getOrdersByStatus = async (req, res) => {
    try {
        const firebaseUid = req.user.uid;
        const { status } = req.query;

        // Validate status
        const allowedStatuses = [
            "Pending",
            "Confirmed",
            "Packed",
            "Delivered",
            "Cancelled"
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid order status"
            });
        }

        // Verify admin role
        const [users] = await db.query(
            `SELECT role
             FROM users
             WHERE firebase_uid = ?`,
            [firebaseUid]
        );

        if (users.length === 0) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        if (users[0].role !== "admin") {
            return res.status(403).json({
                success: false,
                message: "Admin access required"
            });
        }

        const orders =
            await orderService.getOrdersByStatus(status);

        return res.status(200).json({
            success: true,
            count: orders.length,
            orders
        });

    } catch (error) {
        console.error("Get Orders By Status Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch orders by status"
        });
    }
};


module.exports = {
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
};