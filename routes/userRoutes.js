const express = require("express");

const {
    getMyProfile,
    updateMyProfile,
    getAllUsers,
    getUserById,
    changeUserRole,
    deleteUser,
    getAllBookings,
    getAllEvents
} = require("../controllers/userController");

const authenticateUser = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const router = express.Router();


// =====================================
// MY PROFILE
// =====================================

router.get(
    "/me",
    authenticateUser,
    getMyProfile
);

router.put(
    "/me",
    authenticateUser,
    updateMyProfile
);


// =====================================
// ADMIN - BOOKINGS
// =====================================

router.get(
    "/admin/bookings",
    authenticateUser,
    authorizeRoles("admin"),
    getAllBookings
);


// =====================================
// ADMIN - EVENTS
// =====================================

router.get(
    "/admin/events",
    authenticateUser,
    authorizeRoles("admin"),
    getAllEvents
);


// =====================================
// ADMIN - ALL USERS
// =====================================

router.get(
    "/",
    authenticateUser,
    authorizeRoles("admin"),
    getAllUsers
);


// =====================================
// ADMIN - USER BY ID
// =====================================

router.get(
    "/:id",
    authenticateUser,
    authorizeRoles("admin"),
    getUserById
);


// =====================================
// ADMIN - CHANGE ROLE
// =====================================

router.put(
    "/:id/role",
    authenticateUser,
    authorizeRoles("admin"),
    changeUserRole
);


// =====================================
// ADMIN - DELETE USER
// =====================================

router.delete(
    "/:id",
    authenticateUser,
    authorizeRoles("admin"),
    deleteUser
);


module.exports = router;