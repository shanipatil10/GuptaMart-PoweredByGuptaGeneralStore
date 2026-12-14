const express = require("express");
const verifyToken = require("../middleware/authMiddleware");

const {
    getUsers,
    getUserById,
    createUser,
    updateUser,
    deleteUser,
    syncUser,
    checkUser
} = require("../controllers/userController");

const router = express.Router();

router.post("/sync", verifyToken, syncUser);
router.get("/", getUsers);
router.get("/check", verifyToken, checkUser);
router.get("/:id", getUserById);
router.post("/", createUser);
router.put("/:id", updateUser);
router.delete("/:id", deleteUser);


module.exports = router;