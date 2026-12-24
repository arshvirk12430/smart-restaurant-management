
const express = require("express");
const router = express.Router();

const {
    createOrder,
    getMyOrders
} = require("../controllers/orderController");

const {
    verifyToken
} = require("../middleware/authMiddleware");

// Create a new order
router.post("/", verifyToken, createOrder);

// Get logged-in customer's order history
router.get("/my-orders", verifyToken, getMyOrders);

module.exports = router;
