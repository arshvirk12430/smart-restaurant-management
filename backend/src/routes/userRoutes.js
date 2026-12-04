
const express = require("express");
const router = express.Router();

// Import the registration controller
const { registerUser } = require("../controllers/userController");

// Registration route
router.post("/register", registerUser);

module.exports = router;
