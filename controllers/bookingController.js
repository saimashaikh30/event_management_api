const Booking = require("../models/Booking");
const Event = require("../models/Event");


// =====================================
// CREATE BOOKING
// =====================================

const createBooking = async (req, res) => {
    try {
        const { eventId } = req.body;

        // Check event ID
        if (!eventId) {
            return res.status(400).json({
                success: false,
                message: "Event ID is required"
            });
        }

        // Find event
        const event = await Event.findById(eventId);

        if (!event) {
            return res.status(404).json({
                success: false,
                message: "Event not found"
            });
        }

        // Check if event has already happened
        if (event.date <= new Date()) {
            return res.status(400).json({
                success: false,
                message: "Cannot book an event that has already started or ended"
            });
        }

        // Check if user already booked this event
        const existingBooking = await Booking.findOne({
            user: req.user.userId,
            event: eventId
        });

        if (existingBooking) {
            return res.status(409).json({
                success: false,
                message: "You have already booked this event"
            });
        }

        // Count current bookings
        const bookingCount = await Booking.countDocuments({
            event: eventId
        });

        // Check capacity
        if (bookingCount >= event.capacity) {
            return res.status(409).json({
                success: false,
                message: "Event is fully booked"
            });
        }

        // Create booking
        const booking = await Booking.create({
            user: req.user.userId,
            event: eventId
        });

        // Get booking with user and event information
        const populatedBooking = await Booking
            .findById(booking._id)
            .populate("user", "name email role")
            .populate(
                "event",
                "title description date location capacity organizer"
            );

        res.status(201).json({
            success: true,
            message: "Event booked successfully",
            booking: populatedBooking
        });

    } catch (error) {
        console.error("Create Booking Error:", error);

        // Invalid MongoDB ID
        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: "Invalid event ID"
            });
        }

        // Duplicate booking
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "You have already booked this event"
            });
        }

        res.status(500).json({
            success: false,
            message: "Server error while creating booking"
        });
    }
};


// =====================================
// GET MY BOOKINGS
// =====================================

const getMyBookings = async (req, res) => {
    try {
        const bookings = await Booking
            .find({
                user: req.user.userId
            })
            .populate(
                "event",
                "title description date location capacity organizer"
            )
            .sort({ bookingDate: -1 });

        res.status(200).json({
            success: true,
            count: bookings.length,
            bookings
        });

    } catch (error) {
        console.error("Get My Bookings Error:", error);

        res.status(500).json({
            success: false,
            message: "Server error while fetching bookings"
        });
    }
};


// =====================================
// GET BOOKING BY ID
// =====================================

const getBookingById = async (req, res) => {
    try {
        const booking = await Booking
            .findById(req.params.id)
            .populate("user", "name email role")
            .populate(
                "event",
                "title description date location capacity organizer"
            );

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: "Booking not found"
            });
        }

        // Check ownership
        const isOwner =
            booking.user._id.toString() === req.user.userId;

        const isAdmin = req.user.role === "admin";

        if (!isOwner && !isAdmin) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to view this booking"
            });
        }

        res.status(200).json({
            success: true,
            booking
        });

    } catch (error) {
        console.error("Get Booking Error:", error);

        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: "Invalid booking ID"
            });
        }

        res.status(500).json({
            success: false,
            message: "Server error while fetching booking"
        });
    }
};


// =====================================
// CANCEL BOOKING
// =====================================

const cancelBooking = async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.id);

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: "Booking not found"
            });
        }

        // Check ownership
        const isOwner =
            booking.user.toString() === req.user.userId;

        const isAdmin = req.user.role === "admin";

        if (!isOwner && !isAdmin) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to cancel this booking"
            });
        }

        // Get event
        const event = await Event.findById(booking.event);

        if (!event) {
            return res.status(404).json({
                success: false,
                message: "Associated event not found"
            });
        }

        // Don't allow cancellation after event starts
        if (event.date <= new Date()) {
            return res.status(400).json({
                success: false,
                message: "Cannot cancel booking after the event has started"
            });
        }

        await Booking.findByIdAndDelete(req.params.id);

        res.status(200).json({
            success: true,
            message: "Booking cancelled successfully"
        });

    } catch (error) {
        console.error("Cancel Booking Error:", error);

        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: "Invalid booking ID"
            });
        }

        res.status(500).json({
            success: false,
            message: "Server error while cancelling booking"
        });
    }
};


// =====================================
// GET EVENT BOOKINGS
// =====================================

const getEventBookings = async (req, res) => {
    try {
        const event = await Event.findById(req.params.eventId);

        if (!event) {
            return res.status(404).json({
                success: false,
                message: "Event not found"
            });
        }

        // Check if organizer owns event
        const isOrganizer =
            event.organizer.toString() === req.user.userId;

        const isAdmin = req.user.role === "admin";

        if (!isOrganizer && !isAdmin) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to view these bookings"
            });
        }

        const bookings = await Booking
            .find({
                event: req.params.eventId
            })
            .populate("user", "name email role")
            .sort({ bookingDate: -1 });

        res.status(200).json({
            success: true,
            event: {
                id: event._id,
                title: event.title,
                capacity: event.capacity
            },
            totalBookings: bookings.length,
            availableSeats: event.capacity - bookings.length,
            bookings
        });

    } catch (error) {
        console.error("Get Event Bookings Error:", error);

        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: "Invalid event ID"
            });
        }

        res.status(500).json({
            success: false,
            message: "Server error while fetching event bookings"
        });
    }
};


module.exports = {
    createBooking,
    getMyBookings,
    getBookingById,
    cancelBooking,
    getEventBookings
};