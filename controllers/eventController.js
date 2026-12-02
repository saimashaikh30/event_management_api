const Event = require("../models/Event");


// ==========================
// CREATE EVENT
// ==========================
const createEvent = async (req, res) => {
    try {
        const {
            title,
            description,
            date,
            location,
            capacity
        } = req.body;

        // Check required fields
        if (
            !title ||
            !description ||
            !date ||
            !location ||
            capacity === undefined
        ) {
            return res.status(400).json({
                success: false,
                message: "Title, description, date, location and capacity are required"
            });
        }

        // Check capacity
        if (capacity < 1) {
            return res.status(400).json({
                success: false,
                message: "Capacity must be at least 1"
            });
        }

        // Check date
        const eventDate = new Date(date);

        if (isNaN(eventDate.getTime())) {
            return res.status(400).json({
                success: false,
                message: "Invalid event date"
            });
        }

        // Event date must be in the future
        if (eventDate <= new Date()) {
            return res.status(400).json({
                success: false,
                message: "Event date must be in the future"
            });
        }

        // Create event
        const event = await Event.create({
            title,
            description,
            date: eventDate,
            location,
            capacity,
            organizer: req.user.userId
        });

        // Return created event
        const populatedEvent = await Event
            .findById(event._id)
            .populate("organizer", "name email role");

        res.status(201).json({
            success: true,
            message: "Event created successfully",
            event: populatedEvent
        });

    } catch (error) {
        console.error("Create Event Error:", error);

        res.status(500).json({
            success: false,
            message: "Server error while creating event"
        });
    }
};


// ==========================
// GET ALL EVENTS
// ==========================
const getAllEvents = async (req, res) => {
    try {
        const events = await Event
            .find()
            .populate("organizer", "name email role")
            .sort({ date: 1 });

        res.status(200).json({
            success: true,
            count: events.length,
            events
        });

    } catch (error) {
        console.error("Get Events Error:", error);

        res.status(500).json({
            success: false,
            message: "Server error while fetching events"
        });
    }
};


// ==========================
// GET EVENT BY ID
// ==========================
const getEventById = async (req, res) => {
    try {
        const event = await Event
            .findById(req.params.id)
            .populate("organizer", "name email role");

        if (!event) {
            return res.status(404).json({
                success: false,
                message: "Event not found"
            });
        }

        res.status(200).json({
            success: true,
            event
        });

    } catch (error) {
        console.error("Get Event Error:", error);

        // Invalid MongoDB ID
        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: "Invalid event ID"
            });
        }

        res.status(500).json({
            success: false,
            message: "Server error while fetching event"
        });
    }
};


// ==========================
// GET ORGANIZER'S EVENTS
// ==========================
const getMyEvents = async (req, res) => {
    try {
        const events = await Event
            .find({
                organizer: req.user.userId
            })
            .populate("organizer", "name email role")
            .sort({ date: 1 });

        res.status(200).json({
            success: true,
            count: events.length,
            events
        });

    } catch (error) {
        console.error("Get My Events Error:", error);

        res.status(500).json({
            success: false,
            message: "Server error while fetching your events"
        });
    }
};


// ==========================
// UPDATE EVENT
// ==========================
const updateEvent = async (req, res) => {
    try {
        const event = await Event.findById(req.params.id);

        if (!event) {
            return res.status(404).json({
                success: false,
                message: "Event not found"
            });
        }

        // Check ownership
        const isOwner =
            event.organizer.toString() === req.user.userId;

        const isAdmin = req.user.role === "admin";

        if (!isOwner && !isAdmin) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to update this event"
            });
        }

        const {
            title,
            description,
            date,
            location,
            capacity
        } = req.body;

        // Update title
        if (title !== undefined) {
            if (title.trim().length < 3) {
                return res.status(400).json({
                    success: false,
                    message: "Title must be at least 3 characters long"
                });
            }

            event.title = title.trim();
        }

        // Update description
        if (description !== undefined) {
            event.description = description.trim();
        }

        // Update location
        if (location !== undefined) {
            event.location = location.trim();
        }

        // Update capacity
        if (capacity !== undefined) {
            if (capacity < 1) {
                return res.status(400).json({
                    success: false,
                    message: "Capacity must be at least 1"
                });
            }

            event.capacity = capacity;
        }

        // Update date
        if (date !== undefined) {
            const eventDate = new Date(date);

            if (isNaN(eventDate.getTime())) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid event date"
                });
            }

            if (eventDate <= new Date()) {
                return res.status(400).json({
                    success: false,
                    message: "Event date must be in the future"
                });
            }

            event.date = eventDate;
        }

        await event.save();

        const updatedEvent = await Event
            .findById(event._id)
            .populate("organizer", "name email role");

        res.status(200).json({
            success: true,
            message: "Event updated successfully",
            event: updatedEvent
        });

    } catch (error) {
        console.error("Update Event Error:", error);

        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: "Invalid event ID"
            });
        }

        res.status(500).json({
            success: false,
            message: "Server error while updating event"
        });
    }
};


// ==========================
// DELETE EVENT
// ==========================
const deleteEvent = async (req, res) => {
    try {
        const event = await Event.findById(req.params.id);

        if (!event) {
            return res.status(404).json({
                success: false,
                message: "Event not found"
            });
        }

        // Check ownership
        const isOwner =
            event.organizer.toString() === req.user.userId;

        const isAdmin = req.user.role === "admin";

        if (!isOwner && !isAdmin) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to delete this event"
            });
        }

        await Event.findByIdAndDelete(req.params.id);

        res.status(200).json({
            success: true,
            message: "Event deleted successfully"
        });

    } catch (error) {
        console.error("Delete Event Error:", error);

        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: "Invalid event ID"
            });
        }

        res.status(500).json({
            success: false,
            message: "Server error while deleting event"
        });
    }
};


module.exports = {
    createEvent,
    getAllEvents,
    getEventById,
    getMyEvents,
    updateEvent,
    deleteEvent
};