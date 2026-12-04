const express = require("express");
const router = express.Router();

const { verifyToken } = require("../middleware/authMiddleware");
const { requireAdmin } = require("../middleware/adminMiddleware");

const {
  getAllOrders,
  updateOrderStatus,
  getAllReservations,
  updateReservationStatus
} = require("../controllers/adminController");

router.use(verifyToken, requireAdmin);

// Orders
router.get("/orders", getAllOrders);
router.put("/orders/:id/status", updateOrderStatus);

// Reservations
router.get("/reservations", getAllReservations);
router.put("/reservations/:id/status", updateReservationStatus);

module.exports = router;