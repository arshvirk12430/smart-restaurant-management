
const express = require("express");
const router = express.Router();

// Import login controller
const { loginUser } = require("../controllers/authController");

// Login route
router.post("/login", loginUser);

module.exports = router;
