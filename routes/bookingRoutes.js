const express = require("express");

const {
    createBooking,
    getMyBookings,
    getBookingById,
    cancelBooking,
    getEventBookings
} = require("../controllers/bookingController");

const authenticateUser = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const router = express.Router();


// =====================================
// MY BOOKINGS
// =====================================

// GET /api/bookings/my-bookings
router.get(
    "/my-bookings",
    authenticateUser,
    authorizeRoles("attendee"),
    getMyBookings
);


// =====================================
// CREATE BOOKING
// =====================================

// POST /api/bookings
router.post(
    "/",
    authenticateUser,
    authorizeRoles("attendee"),
    createBooking
);


// =====================================
// EVENT BOOKINGS
// =====================================

// GET /api/bookings/event/:eventId
router.get(
    "/event/:eventId",
    authenticateUser,
    authorizeRoles("organizer", "admin"),
    getEventBookings
);


// =====================================
// BOOKING BY ID
// =====================================

// GET /api/bookings/:id
router.get(
    "/:id",
    authenticateUser,
    authorizeRoles("attendee", "admin"),
    getBookingById
);


// =====================================
// CANCEL BOOKING
// =====================================

// DELETE /api/bookings/:id
router.delete(
    "/:id",
    authenticateUser,
    authorizeRoles("attendee", "admin"),
    cancelBooking
);


module.exports = router;