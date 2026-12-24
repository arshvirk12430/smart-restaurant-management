
const pool = require("../config/db");

// Create a new reservation
const createReservation = async (req, res) => {
    try {
        const {
            reservation_date,
            reservation_time,
            guests,
            special_requests
        } = req.body;

        const userId = req.user.id;

        // Validate required fields
        if (!reservation_date || !reservation_time || !guests) {
            return res.status(400).json({
                message: "Please provide date, time, and number of guests."
            });
        }

        if (!Number.isInteger(Number(guests)) || Number(guests) < 1) {
            return res.status(400).json({
                message: "Number of guests must be at least 1."
            });
        }

        // Check for an existing reservation at the same date and time
        const [existingReservations] = await pool.query(
            `SELECT id FROM reservations
             WHERE reservation_date = ?
             AND reservation_time = ?
             AND status != 'cancelled'`,
            [reservation_date, reservation_time]
        );

        if (existingReservations.length >= 5) {
            return res.status(409).json({
                message: "Sorry, this time slot is fully booked. Please choose another time."
            });
        }

        // Save reservation
        const [result] = await pool.query(
            `INSERT INTO reservations
             (user_id, reservation_date, reservation_time, guests, special_requests)
             VALUES (?, ?, ?, ?, ?)`,
            [
                userId,
                reservation_date,
                reservation_time,
                Number(guests),
                special_requests || null
            ]
        );

        res.status(201).json({
            message: "Reservation created successfully!",
            reservationId: result.insertId
        });

    } catch (error) {
        console.error("Reservation error:", error.message);

        res.status(500).json({
            message: "Unable to create reservation."
        });
    }
};

// Get reservations belonging to the logged-in customer
const getMyReservations = async (req, res) => {
    try {
        const userId = req.user.id;

        const [reservations] = await pool.query(
            `SELECT * FROM reservations
             WHERE user_id = ?
             ORDER BY reservation_date DESC, reservation_time DESC`,
            [userId]
        );

        res.status(200).json({
            message: "Reservations retrieved successfully!",
            reservations
        });

    } catch (error) {
        console.error("Get reservations error:", error.message);

        res.status(500).json({
            message: "Unable to retrieve reservations."
        });
    }
};

module.exports = {
    createReservation,
    getMyReservations
};
