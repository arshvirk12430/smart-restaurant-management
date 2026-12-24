
const express = require("express");
const router = express.Router();

const {
    createReservation,
    getMyReservations
} = require("../controllers/reservationController");

const {
    verifyToken
} = require("../middleware/authMiddleware");

router.post("/", verifyToken, createReservation);

router.get("/my-reservations", verifyToken, getMyReservations);

module.exports = router;
