const express = require("express");
const verifyToken = require("../middleware/authMiddleware");

const {
    getProducts,
    getProductById,
    createProduct,
    updateProduct,
    deleteProduct,
    getLowStockProducts,
    restockProduct,
    searchAndFilterProducts
} = require("../controllers/productController");

const router = express.Router();

router.get("/", searchAndFilterProducts);

router.get(
    "/admin/low-stock",
    verifyToken,
    getLowStockProducts
);
router.patch(
    "/admin/restock/:id",
    verifyToken,
    restockProduct
);
router.get("/:id", getProductById);
router.post("/", createProduct);
router.put("/:id", updateProduct);
router.delete("/:id", deleteProduct);


module.exports = router;