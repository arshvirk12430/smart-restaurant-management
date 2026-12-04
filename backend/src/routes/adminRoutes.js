const express = require("express");
const router = express.Router();

const { verifyToken } = require("../middleware/authMiddleware");
const { requireAdmin } = require("../middleware/adminMiddleware");

const {
  getAllOrders,
  updateOrderStatus,
  getAllReservations,
  updateReservationStatus,
  getAdminMenuItems,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem
} = require("../controllers/adminController");


router.use(verifyToken, requireAdmin);

// Menu management
router.get("/menu", getAdminMenuItems);
router.post("/menu", createMenuItem);
router.put("/menu/:id", updateMenuItem);
router.delete("/menu/:id", deleteMenuItem);

// Orders
router.get("/orders", getAllOrders);
router.put("/orders/:id/status", updateOrderStatus);

// Reservations
router.get("/reservations", getAllReservations);
router.put("/reservations/:id/status", updateReservationStatus);

module.exports = router;