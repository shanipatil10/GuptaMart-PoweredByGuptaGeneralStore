const db = require("../config/db");

// GET ALL USERS
const getAllUsers = async () => {
    const [rows] = await db.query(
        `SELECT
            id,
            name,
            email,
            phone,
            address,
            role
         FROM users
         ORDER BY id ASC`
    );

    return rows;
};


 // SEARCH USERS
const searchUsers = async (searchTerm) => {
    const [rows] = await db.query(
        `SELECT
            id,
            name,
            email,
            phone,
            address,
            role
         FROM users
         WHERE name LIKE ?
            OR email LIKE ?
            OR phone LIKE ?
         ORDER BY id ASC`,
        [
            `%${searchTerm}%`,
            `%${searchTerm}%`,
            `%${searchTerm}%`
        ]
    );

    return rows;
};


// GET USER BY ID
const getUserById = async (id) => {
    const [rows] = await db.query(
        "SELECT * FROM users WHERE id = ?",
        [id]
    );

    return rows[0];
};

// CREATE USER
const createUser = async (userData) => {
    const {
        firebase_uid,
        name,
        email,
        phone,
        address,
        role
    } = userData;

    const [result] = await db.query(
        `INSERT INTO users
        (firebase_uid, name, email, phone, address, role)
        VALUES (?, ?, ?, ?, ?, ?)`,
        [
            firebase_uid,
            name,
            email,
            phone,
            address || null,
            role || "customer"
        ]
    );

    return await getUserById(result.insertId);
};

// UPDATE USER
const updateUser = async (id, userData) => {
    const {
        name,
        email,
        phone,
        address,
        role
    } = userData;

    const [result] = await db.query(
        `UPDATE users
         SET name = ?,
             email = ?,
             phone = ?,
             address = ?,
             role = ?
         WHERE id = ?`,
        [
            name,
            email,
            phone,
            address || null,
            role || "customer",
            id
        ]
    );

    if (result.affectedRows === 0) {
        return null;
    }

    return await getUserById(id);
};

// DELETE USER
const deleteUser = async (id) => {
    const [result] = await db.query(
        "DELETE FROM users WHERE id = ?",
        [id]
    );

    if (result.affectedRows === 0) {
        return null;
    }

    return true;
};


const getUserByFirebaseUid = async (firebaseUid) => {
    const [rows] = await db.query(
        `SELECT id, firebase_uid, name, email, phone, role
         FROM users WHERE firebase_uid = ?`,
        [firebaseUid]
    );

    return rows[0] || null;
};

//making new admin 
const updateUserRole = async (
    targetUserId,
    newRole,
    actorFirebaseUid
) => {
    // Only valid roles are allowed
    if (!["admin", "customer"].includes(newRole)) {
        throw new Error("INVALID_ROLE");
    }

    // Get the logged-in admin
    const actor = await getUserByFirebaseUid(actorFirebaseUid);

    if (!actor || actor.role !== "admin") {
        throw new Error("FORBIDDEN");
    }

    // Get target user
    const targetUser = await getUserById(targetUserId);

    if (!targetUser) {
        throw new Error("USER_NOT_FOUND");
    }

    // Prevent admin from changing their own role
    if (actor.id === targetUser.id) {
        throw new Error("CANNOT_CHANGE_OWN_ROLE");
    }

    // If demoting an admin, ensure at least one admin remains
    if (targetUser.role === "admin" && newRole === "customer") {
        const [admins] = await db.query(
            `SELECT COUNT(*) AS total
             FROM users
             WHERE role = 'admin'`
        );

        if (admins[0].total <= 1) {
            throw new Error("LAST_ADMIN");
        }
    }

    await db.query(
        `UPDATE users
         SET role = ?
         WHERE id = ?`,
        [newRole, targetUserId]
    );

    return await getUserById(targetUserId);
};


const syncUser = async (firebaseUid, name, email, phone) => {
    const existingUser = await getUserByFirebaseUid(firebaseUid);

    if (existingUser) {
        await db.query(
            `UPDATE users
             SET name = ?, email = ?, phone = ?
             WHERE firebase_uid = ?`,
            [name, email, phone, firebaseUid]
        );

        return await getUserByFirebaseUid(firebaseUid);
    }

    const [result] = await db.query(
        `INSERT INTO users
         (firebase_uid, name, email, phone, role)
         VALUES (?, ?, ?, ?, 'customer')`,
        [firebaseUid, name, email, phone]
    );

    return await getUserById(result.insertId);
};


module.exports = {
    getAllUsers,
    getUserById,
    getUserByFirebaseUid,
    createUser,
    updateUser,
    updateUserRole,
    deleteUser,
    syncUser,
    searchUsers,
};