const express = require("express");

const {
    createEvent,
    getAllEvents,
    getEventById,
    getMyEvents,
    updateEvent,
    deleteEvent
} = require("../controllers/eventController");

const authenticateUser = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const router = express.Router();


// =====================================
// PUBLIC
// =====================================

// GET /api/events
router.get("/", getAllEvents);


// =====================================
// ORGANIZER
// =====================================

// GET /api/events/my-events
router.get(
    "/my-events",
    authenticateUser,
    authorizeRoles("organizer"),
    getMyEvents
);


// POST /api/events
router.post(
    "/",
    authenticateUser,
    authorizeRoles("organizer"),
    createEvent
);


// =====================================
// EVENT BY ID
// =====================================

// GET /api/events/:id
router.get("/:id", getEventById);


// PUT /api/events/:id
router.put(
    "/:id",
    authenticateUser,
    authorizeRoles("organizer", "admin"),
    updateEvent
);


// DELETE /api/events/:id
router.delete(
    "/:id",
    authenticateUser,
    authorizeRoles("organizer", "admin"),
    deleteEvent
);


module.exports = router;