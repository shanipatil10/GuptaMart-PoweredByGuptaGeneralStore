
const db = require("../config/db");

const verifyAdmin = async (req, res, next) => {
    try {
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

        next();

    } catch (error) {
        console.error("Admin Middleware Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to verify admin access."
        });
    }
};

module.exports = verifyAdmin;
