const db = require("../config/db");

const getAllOrders = async () => {
    const [rows] = await db.query(`
        SELECT *
        FROM orders
        ORDER BY created_at DESC
    `);

    return rows;
};

// GET ORDERS BY USER ID
const getOrdersByUserId = async (userId) => {
    const [rows] = await db.query(
        `SELECT *
         FROM orders
         WHERE user_id = ?
         ORDER BY created_at DESC`,
        [userId]
    );

    return rows;
};
// GET ORDERS BY STATUS
const getOrdersByStatus = async (orderStatus) => {
    const [rows] = await db.query(
        `SELECT *
         FROM orders
         WHERE order_status = ?
         ORDER BY created_at DESC`,
        [orderStatus]
    );

    return rows;
};

// GET ORDER BY ID
const getOrderById = async (id) => {
    const [rows] = await db.query(
        `SELECT *
         FROM orders
         WHERE id = ?`,
        [id]
    );

    return rows[0];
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

const createOrder = async (orderData) => {
    const {
        user_id,
        customer_name,
        phone,
        address,
        landmark,
        pincode,
        total_amount,
        payment_method
    } = orderData;

    const [result] = await db.query(
        `INSERT INTO orders
        (user_id, customer_name, phone, address, landmark, pincode, total_amount, payment_method)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
            user_id,
            customer_name,
            phone,
            address,
            landmark,
            pincode,
            total_amount,
            payment_method
        ]
    );

    return await getOrderById(result.insertId);
};

const addOrderItem = async (orderItemData) => {
    const {
        order_id,
        product_id,
        quantity,
        price
    } = orderItemData;

    const [result] = await db.query(
        `INSERT INTO order_items
        (order_id, product_id, quantity, price)
        VALUES (?, ?, ?, ?)`,
        [
            order_id,
            product_id,
            quantity,
            price
        ]
    );

    return result.insertId;
};

// GET ORDER ITEMS
const getOrderItems = async (orderId) => {
    const [rows] = await db.query(
        `SELECT
            oi.id,
            oi.order_id,
            oi.product_id,
            oi.quantity,
            oi.price,
            p.name,
            p.image_url
         FROM order_items oi
         JOIN products p ON oi.product_id = p.id
         WHERE oi.order_id = ?`,
        [orderId]
    );

    return rows;
};

const getOrderDetails = async (orderId) => {
    const order = await getOrderById(orderId);

    if (!order) {
        return null;
    }

    const items = await getOrderItems(orderId);

    return {
        ...order,
        items
    };
};

const getOrderDetailsForUser = async (orderId, userId) => {
    const order = await getOrderByIdForUser(orderId, userId);

    if (!order) {
        return null;
    }

    const items = await getOrderItems(orderId);

    return {
        ...order,
        items
    };
};
//update order status

const updateOrderStatus = async (id, order_status) => {
    const connection = await db.getConnection();

    try {
        await connection.beginTransaction();

        // 1. Lock order row
        const [orders] = await connection.query(
            `SELECT id, order_status
             FROM orders
             WHERE id = ?
             FOR UPDATE`,
            [id]
        );

        if (orders.length === 0) {
            await connection.rollback();
            return null;
        }

        const currentStatus = orders[0].order_status;

        // 2. Same status: no changes required
        if (currentStatus === order_status) {
            await connection.commit();
            return await getOrderById(id);
        }

        // 3. Validate allowed status transitions

const allowedTransitions = {
    Pending: ["Confirmed", "Cancelled"],
    Confirmed: ["Packed", "Cancelled"],
    Packed: ["Delivered", "Cancelled"],
    Delivered: [],
    Cancelled: []
};

if (!allowedTransitions[currentStatus]?.includes(order_status)) {
    throw new Error(
        `Invalid order status transition: ${currentStatus} -> ${order_status}`
    );
}

        // 4. Delivered orders cannot be cancelled
        if (
            currentStatus === "Delivered" &&
            order_status === "Cancelled"
        ) {
            throw new Error(
                "Delivered orders cannot be cancelled."
            );
        }

        // 5. Restore stock when cancelling
        if (order_status === "Cancelled") {

            const [orderItems] = await connection.query(
                `SELECT product_id, quantity
                 FROM order_items
                 WHERE order_id = ?`,
                [id]
            );

            for (const item of orderItems) {
                await connection.query(
                    `UPDATE products
                     SET stock = stock + ?
                     WHERE id = ?`,
                    [
                        item.quantity,
                        item.product_id
                    ]
                );
            }
        }

        // 6. Update order status
        await connection.query(
            `UPDATE orders
             SET order_status = ?
             WHERE id = ?`,
            [order_status, id]
        );

        // 7. Commit transaction
        await connection.commit();

        // 8. Return updated order
        return await getOrderById(id);

    } catch (error) {

        await connection.rollback();

        console.error("Update Order Status Error:", error);

        throw error;

    } finally {
        connection.release();
    }
};


// GET CART ITEMS FOR CHECKOUT
const getCartItemsForCheckout = async (userId) => {
    const [rows] = await db.query(
        `SELECT
            ci.product_id,
            ci.quantity,
            p.price,
            p.stock
         FROM cart c
         JOIN cart_items ci ON c.id = ci.cart_id
         JOIN products p ON ci.product_id = p.id
         WHERE c.user_id = ?`,
        [userId]
    );

    return rows;
};


// CHECKOUT
// CHECKOUT
const checkout = async (orderData) => {

    const {
        user_id,
        customer_name,
        phone,
        address,
        landmark,
        pincode,
        payment_method
    } = orderData;

    // Get a dedicated database connection
    const connection = await db.getConnection();

    try {

        // Start transaction
        await connection.beginTransaction();

        // 1. Get cart items
        const [cartItems] = await connection.query(
            `SELECT 
                ci.product_id,
                ci.quantity,
                p.price,
                p.stock
             FROM cart_items ci
             JOIN cart c ON ci.cart_id = c.id
             JOIN products p ON ci.product_id = p.id
             WHERE c.user_id = ?
             FOR UPDATE`,
            [user_id]
        );

        // Cart empty
        if (cartItems.length === 0) {
            await connection.rollback();
            return null;
        }


        // 2. Check stock
        for (const item of cartItems) {

            if (item.quantity > item.stock) {

                await connection.rollback();

                return {
                    stockError: true,
                    productId: item.product_id,
                    requested: item.quantity,
                    available: item.stock
                };
            }
        }


        // 3. Calculate total
        const totalAmount = cartItems.reduce(
            (total, item) =>
                total + Number(item.price) * item.quantity,
            0
        );


        // 4. Create order
        const [orderResult] = await connection.query(
            `INSERT INTO orders
            (user_id, customer_name, phone, address, landmark, pincode, total_amount, payment_method)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                user_id,
                customer_name,
                phone,
                address,
                landmark,
                pincode,
                totalAmount,
                payment_method || "COD"
            ]
        );

        const orderId = orderResult.insertId;


        // 5. Move cart items to order_items
        for (const item of cartItems) {

            await connection.query(
                `INSERT INTO order_items
                (order_id, product_id, quantity, price)
                VALUES (?, ?, ?, ?)`,
                [
                    orderId,
                    item.product_id,
                    item.quantity,
                    item.price
                ]
            );


            // 6. Decrease product stock
            await connection.query(
                `UPDATE products
                 SET stock = stock - ?
                 WHERE id = ?
                 AND stock >= ?`,
                [
                    item.quantity,
                    item.product_id,
                    item.quantity
                ]
            );
        }


        // 7. Clear cart
        await connection.query(
            `DELETE ci
             FROM cart_items ci
             JOIN cart c ON ci.cart_id = c.id
             WHERE c.user_id = ?`,
            [user_id]
        );


        // 8. Commit transaction
        await connection.commit();


        // 9. Return complete order
        return await getOrderDetails(orderId);

    } catch (error) {

        // Something failed → undo everything
        await connection.rollback();

        console.error("Checkout Transaction Error:", error);

        throw error;

    } finally {

        // Release connection
        connection.release();
    }
};
// GET ADMIN DASHBOARD STATS
const getAdminDashboardStats = async () => {
    const [rows] = await db.query(`
        SELECT
            COUNT(*) AS totalOrders,

            COALESCE(
                SUM(
                    CASE
                        WHEN order_status != 'Cancelled'
                        THEN total_amount
                        ELSE 0
                    END
                ), 0
            ) AS totalRevenue,

            SUM(
                CASE
                    WHEN order_status = 'Pending'
                    THEN 1
                    ELSE 0
                END
            ) AS pendingOrders

        FROM orders
    `);

    return rows[0];
};


 // GET MONTHLY REVENUE ANALYTICS
const getMonthlyRevenue = async () => {
    const [rows] = await db.query(`
        SELECT
            DATE_FORMAT(created_at, '%Y-%m') AS month,
            DATE_FORMAT(created_at, '%b %Y') AS monthLabel,

            COALESCE(
                SUM(
                    CASE
                        WHEN order_status != 'Cancelled'
                        THEN total_amount
                        ELSE 0
                    END
                ), 0
            ) AS monthlyRevenue

        FROM orders

        WHERE created_at >= DATE_FORMAT(
            DATE_SUB(CURDATE(), INTERVAL 11 MONTH),
            '%Y-%m-01'
        )

        GROUP BY
    DATE_FORMAT(created_at, '%Y-%m'),
    DATE_FORMAT(created_at, '%b %Y')

ORDER BY
    DATE_FORMAT(created_at, '%Y-%m')
    `);

    return rows;
};


 // GET TOP SELLING PRODUCTS
const getTopSellingProducts = async () => {
    const [rows] = await db.query(`
        SELECT
            p.id AS productId,
            p.name AS productName,

            SUM(oi.quantity) AS totalQuantitySold,

            SUM(oi.quantity * oi.price) AS totalRevenue

        FROM order_items oi

        JOIN orders o
            ON oi.order_id = o.id

        JOIN products p
            ON oi.product_id = p.id

        WHERE o.order_status != 'Cancelled'

        GROUP BY
            p.id,
            p.name

        ORDER BY
            totalQuantitySold DESC

        LIMIT 5
    `);

    return rows;
};

// CANCEL ORDER BY USER
const cancelOrderForUser = async (orderId, userId) => {
    const connection = await db.getConnection();

    try {
        await connection.beginTransaction();

        // Find user's order and lock the row
        const [orders] = await connection.query(
            `SELECT id, order_status
             FROM orders
             WHERE id = ? AND user_id = ?
             FOR UPDATE`,
            [orderId, userId]
        );

        if (orders.length === 0) {
            await connection.rollback();
            return null;
        }

        const currentStatus = orders[0].order_status;

        // Allow cancellation only for Pending and Confirmed
        if (!["Pending", "Confirmed"].includes(currentStatus)) {
            throw new Error(
                `Order cannot be cancelled when status is ${currentStatus}.`
            );
        }

        // Get ordered products
        const [orderItems] = await connection.query(
            `SELECT product_id, quantity
             FROM order_items
             WHERE order_id = ?`,
            [orderId]
        );

        // Restore product stock
        for (const item of orderItems) {
            await connection.query(
                `UPDATE products
                 SET stock = stock + ?
                 WHERE id = ?`,
                [item.quantity, item.product_id]
            );
        }

        // Update order status
        await connection.query(
            `UPDATE orders
             SET order_status = 'Cancelled'
             WHERE id = ?`,
            [orderId]
        );

        await connection.commit();

        return await getOrderById(orderId);

    } catch (error) {
        await connection.rollback();
        throw error;

    } finally {
        connection.release();
    }
};



module.exports = {
    getAllOrders,
    getOrdersByUserId,
    getOrderById,
    getOrderByIdForUser,
    getOrderDetails,
    getOrderDetailsForUser,
    createOrder,
    addOrderItem,
    getOrderItems,
    updateOrderStatus,
    getCartItemsForCheckout,
    checkout,
    getAdminDashboardStats,
    getMonthlyRevenue,
    getTopSellingProducts,
    getOrdersByStatus,
    cancelOrderForUser,
};