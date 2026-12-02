const User = require("../models/User");
const Event = require("../models/Event");
const Booking = require("../models/Booking");


// =====================================
// GET MY PROFILE
// =====================================

const getMyProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user.userId)
            .select("-password");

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
        console.error("Get Profile Error:", error);

        res.status(500).json({
            success: false,
            message: "Server error while fetching profile"
        });
    }
};


// =====================================
// UPDATE MY PROFILE
// =====================================

const updateMyProfile = async (req, res) => {
    try {
        const { name, email } = req.body;

        const user = await User.findById(req.user.userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        if (name !== undefined) {
            if (name.trim().length < 2) {
                return res.status(400).json({
                    success: false,
                    message: "Name must be at least 2 characters long"
                });
            }

            user.name = name.trim();
        }

        if (email !== undefined) {
            const existingUser = await User.findOne({
                email: email.toLowerCase().trim(),
                _id: { $ne: user._id }
            });

            if (existingUser) {
                return res.status(409).json({
                    success: false,
                    message: "Email is already registered"
                });
            }

            user.email = email.toLowerCase().trim();
        }

        await user.save();

        const updatedUser = await User.findById(user._id)
            .select("-password");

        res.status(200).json({
            success: true,
            message: "Profile updated successfully",
            user: updatedUser
        });

    } catch (error) {
        console.error("Update Profile Error:", error);

        res.status(500).json({
            success: false,
            message: "Server error while updating profile"
        });
    }
};


// =====================================
// GET ALL USERS - ADMIN
// =====================================

const getAllUsers = async (req, res) => {
    try {
        const users = await User.find()
            .select("-password")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: users.length,
            users
        });

    } catch (error) {
        console.error("Get All Users Error:", error);

        res.status(500).json({
            success: false,
            message: "Server error while fetching users"
        });
    }
};


// =====================================
// GET USER BY ID - ADMIN
// =====================================

const getUserById = async (req, res) => {
    try {
        const user = await User.findById(req.params.id)
            .select("-password");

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
        console.error("Get User Error:", error);

        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: "Invalid user ID"
            });
        }

        res.status(500).json({
            success: false,
            message: "Server error while fetching user"
        });
    }
};


// =====================================
// CHANGE USER ROLE - ADMIN
// =====================================

const changeUserRole = async (req, res) => {
    try {
        const { role } = req.body;

        const allowedRoles = [
            "attendee",
            "organizer",
            "admin"
        ];

        if (!allowedRoles.includes(role)) {
            return res.status(400).json({
                success: false,
                message: "Invalid role"
            });
        }

        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        // Prevent admin from changing their own role
        if (user._id.toString() === req.user.userId) {
            return res.status(400).json({
                success: false,
                message: "You cannot change your own role"
            });
        }

        user.role = role;

        await user.save();

        res.status(200).json({
            success: true,
            message: "User role updated successfully",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error("Change Role Error:", error);

        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: "Invalid user ID"
            });
        }

        res.status(500).json({
            success: false,
            message: "Server error while changing user role"
        });
    }
};


// =====================================
// DELETE USER - ADMIN
// =====================================

const deleteUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        // Prevent admin from deleting themselves
        if (user._id.toString() === req.user.userId) {
            return res.status(400).json({
                success: false,
                message: "You cannot delete your own account"
            });
        }

        // Delete user's bookings
        await Booking.deleteMany({
            user: user._id
        });

        // Delete events created by the user
        const userEvents = await Event.find({
            organizer: user._id
        }).select("_id");

        const eventIds = userEvents.map(event => event._id);

        // Delete bookings associated with those events
        if (eventIds.length > 0) {
            await Booking.deleteMany({
                event: { $in: eventIds }
            });
        }

        // Delete events
        await Event.deleteMany({
            organizer: user._id
        });

        // Delete user
        await User.findByIdAndDelete(user._id);

        res.status(200).json({
            success: true,
            message: "User and associated data deleted successfully"
        });

    } catch (error) {
        console.error("Delete User Error:", error);

        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: "Invalid user ID"
            });
        }

        res.status(500).json({
            success: false,
            message: "Server error while deleting user"
        });
    }
};


// =====================================
// GET ALL BOOKINGS - ADMIN
// =====================================

const getAllBookings = async (req, res) => {
    try {
        const bookings = await Booking.find()
            .populate("user", "name email role")
            .populate(
                "event",
                "title description date location capacity organizer"
            )
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: bookings.length,
            bookings
        });

    } catch (error) {
        console.error("Get All Bookings Error:", error);

        res.status(500).json({
            success: false,
            message: "Server error while fetching bookings"
        });
    }
};


// =====================================
// GET ALL EVENTS - ADMIN
// =====================================

const getAllEvents = async (req, res) => {
    try {
        const events = await Event.find()
            .populate("organizer", "name email role")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: events.length,
            events
        });

    } catch (error) {
        console.error("Get All Events Error:", error);

        res.status(500).json({
            success: false,
            message: "Server error while fetching events"
        });
    }
};


module.exports = {
    getMyProfile,
    updateMyProfile,
    getAllUsers,
    getUserById,
    changeUserRole,
    deleteUser,
    getAllBookings,
    getAllEvents
};