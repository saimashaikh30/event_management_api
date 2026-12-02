const express = require("express");

const {
    registerUser,
    loginUser,
    getCurrentUser
} = require("../controllers/authcontroller");

const authenticateUser = require("../middleware/authMiddleware");

const router = express.Router();


// POST /api/auth/register
router.post("/register", registerUser);


// POST /api/auth/login
router.post("/login", loginUser);


// GET /api/auth/me
router.get("/me", authenticateUser, getCurrentUser);


module.exports = router;