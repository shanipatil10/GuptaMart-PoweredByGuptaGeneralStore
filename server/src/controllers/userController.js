const userService = require("../services/userService");

// GET ALL USERS
const getUsers = async (req, res) => {
    try {
        const users = await userService.getAllUsers();

        res.status(200).json({
            success: true,
            count: users.length,
            users
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch users"
        });
    }
};


 // SEARCH USERS
const searchUsers = async (req, res) => {
    try {
        const { search } = req.query;

        if (!search || !search.trim()) {
            return res.status(400).json({
                success: false,
                message: "Search term is required."
            });
        }

        const users = await userService.searchUsers(
            search.trim()
        );

        return res.status(200).json({
            success: true,
            count: users.length,
            users
        });

    } catch (error) {
        console.error("Search Users Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to search users."
        });
    }
};


// GET USER BY ID
const getUserById = async (req, res) => {
    try {
        const user = await userService.getUserById(req.params.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        res.status(200).json({
            success: true,
            user
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch user"
        });
    }
};

// CREATE USER
const createUser = async (req, res) => {
    try {
        const user = await userService.createUser(req.body);

        res.status(201).json({
            success: true,
            message: "User created successfully",
            user
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Failed to create user"
        });
    }
};

// UPDATE USER
const updateUser = async (req, res) => {
    try {
        const user = await userService.updateUser(
            req.params.id,
            req.body
        );

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "User updated successfully",
            user
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Failed to update user"
        });
    }
};

// DELETE USER
const deleteUser = async (req, res) => {
    try {
        const deleted = await userService.deleteUser(req.params.id);

        if (!deleted) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "User deleted successfully"
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Failed to delete user"
        });
    }
};

//sync user with firebase uid

const syncUser = async (req, res) => {
  try {
    const { name, phone } = req.body;
    const firebaseUid = req.user.uid;
    const email = req.user.email;

    if (!name?.trim() || !phone?.trim() || !email) {
      return res.status(400).json({
        success: false,
        message: "Name, phone and email are required",
      });
    }

    if (!/^[0-9]{10}$/.test(phone.trim())) {
      return res.status(400).json({
        success: false,
        message: "Invalid phone number",
      });
    }

    const user = await userService.syncUser(
      firebaseUid,
      name.trim(),
      email,
      phone.trim()
    );

    return res.status(200).json({
      success: true,
      message: "User synced successfully",
      user,
    });
  } catch (error) {
    console.error("User Sync Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to sync user",
    });
  }
};

const checkUser = async (req, res) => {
    try {
        const firebaseUid = req.user.uid;

        const user = await userService.getUserByFirebaseUid(firebaseUid);

        return res.status(200).json({
            success: true,
            exists: !!user,
            user: user || null
        });

    } catch (error) {
        console.error("Check User Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to check user"
        });
    }
};

//making new admin 
const updateUserRole = async (req, res) => {
    try {
        const targetUserId = req.params.id;
        const { role } = req.body;
        const actorFirebaseUid = req.user.uid;

        const user = await userService.updateUserRole(
            targetUserId,
            role,
            actorFirebaseUid
        );

        return res.status(200).json({
            success: true,
            message: "User role updated successfully",
            user
        });

    } catch (error) {
        console.error("Update User Role Error:", error);

        if (error.message === "INVALID_ROLE") {
            return res.status(400).json({
                success: false,
                message: "Invalid role"
            });
        }

        if (error.message === "FORBIDDEN") {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to change user roles"
            });
        }

        if (error.message === "USER_NOT_FOUND") {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        if (
            error.message === "CANNOT_CHANGE_OWN_ROLE" ||
            error.message === "LAST_ADMIN"
        ) {
            return res.status(400).json({
                success: false,
                message: "This admin role change is not allowed"
            });
        }

        return res.status(500).json({
            success: false,
            message: "Failed to update user role"
        });
    }
};


module.exports = {
    getUsers,
    getUserById,
    createUser,
    updateUser,
    updateUserRole,
    deleteUser,
    syncUser,
    checkUser,
    searchUsers,
};