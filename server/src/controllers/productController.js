const productService = require("../services/productService");
const db = require("../config/db");

// ===============================
// GET ALL PRODUCTS
// ===============================
const getProducts = async (req, res) => {
    try {
        const products = await productService.getAllProducts();

        res.status(200).json({
            success: true,
            count: products.length,
            products
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch products"
        });
    }
};

 // SEARCH & FILTER PRODUCTS
const searchAndFilterProducts = async (req, res) => {
    try {
        const filters = req.query;

        const products =
            await productService.searchAndFilterProducts(filters);

        return res.status(200).json({
            success: true,
            count: products.length,
            products
        });

    } catch (error) {
        console.error("Search & Filter Products Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to search and filter products"
        });
    }
};


// ===============================
// GET PRODUCT BY ID
// ===============================
const getProductById = async (req, res) => {
    try {
        const product = await productService.getProductById(req.params.id);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        res.status(200).json({
            success: true,
            product
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch product"
        });
    }
};

// ===============================
// CREATE PRODUCT
// ===============================
const createProduct = async (req, res) => {
    try {
        const product = await productService.createProduct(req.body);

        res.status(201).json({
            success: true,
            message: "Product created successfully",
            product
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Failed to create product"
        });
    }
};

// ===============================
// UPDATE PRODUCT (Dummy for now)
// ===============================
const updateProduct = async (req, res) => {
    try {
        const product = await productService.updateProduct(
            req.params.id,
            req.body
        );

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Product updated successfully",
            product
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Failed to update product"
        });
    }
};

// ===============================
// DELETE PRODUCT (Dummy for now)
// ===============================
const deleteProduct = async (req, res) => {
    try {
        const deleted = await productService.deleteProduct(req.params.id);

        if (!deleted) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Product deleted successfully"
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Failed to delete product"
        });
    }
};
// GET LOW STOCK PRODUCTS
const getLowStockProducts = async (req, res) => {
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

        // Fetch low stock products
        const products =
            await productService.getLowStockProducts();

        return res.status(200).json({
            success: true,
            count: products.length,
            products
        });

    } catch (error) {
        console.error("Low Stock Products Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch low stock products"
        });
    }
};

// RESTOCK PRODUCT
const restockProduct = async (req, res) => {
    try {
        const firebaseUid = req.user.uid;
        const productId = req.params.id;
        const { quantity } = req.body;

        // Validate quantity
        if (
            !Number.isInteger(quantity) ||
            quantity <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Quantity must be a positive integer"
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

        // Restock product
        const product = await productService.restockProduct(
            productId,
            quantity
        );

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Product restocked successfully",
            product
        });

    } catch (error) {
        console.error("Restock Product Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to restock product"
        });
    }
};

module.exports = {
    getProducts,
    getProductById,
    createProduct,
    updateProduct,
    deleteProduct,
    getLowStockProducts,
    restockProduct,
    searchAndFilterProducts,
};