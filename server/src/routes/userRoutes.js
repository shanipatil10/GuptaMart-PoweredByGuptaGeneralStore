const express = require("express");
const verifyToken = require("../middleware/authMiddleware");
const verifyAdmin = require("../middleware/adminMiddleware");

const {
    getUsers,
    getUserById,
    createUser,
    updateUser,
    updateUserRole,
    deleteUser,
    syncUser,
    checkUser,
    searchUsers,
} = require("../controllers/userController");

const router = express.Router();

// CUSTOMER AUTH ROUTES
router.post("/sync", verifyToken, syncUser);
router.get("/check", verifyToken, checkUser);

// ADMIN ROUTES
router.get("/", verifyToken, verifyAdmin, getUsers);
router.get("/search", verifyToken, verifyAdmin, searchUsers);
router.patch("/:id/role", verifyToken, verifyAdmin, updateUserRole);
router.get("/:id", verifyToken, verifyAdmin, getUserById);
router.post("/", verifyToken, verifyAdmin, createUser);
router.put("/:id", verifyToken, verifyAdmin, updateUser);
router.delete("/:id", verifyToken, verifyAdmin, deleteUser);

module.exports = router;