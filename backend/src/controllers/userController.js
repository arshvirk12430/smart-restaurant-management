
const pool = require("../config/db");
const bcrypt = require("bcrypt");

// Register a new customer
const registerUser = async (req, res) => {
    try {
        const { name, email, password, phone } = req.body;

        // Check required fields
        if (!name || !email || !password) {
            return res.status(400).json({
                message: "Name, email and password are required."
            });
        }

        // Check whether the email already exists
        const [existingUsers] = await pool.query(
            "SELECT id FROM users WHERE email = ?",
            [email]
        );

        if (existingUsers.length > 0) {
            return res.status(409).json({
                message: "Email is already registered."
            });
        }

        // Secure the password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Save customer in MySQL
        const [result] = await pool.query(
            `INSERT INTO users
            (name, email, password_hash, phone)
            VALUES (?, ?, ?, ?)`,
            [name, email, hashedPassword, phone || null]
        );

        res.status(201).json({
            message: "Customer registered successfully!",
            user: {
                id: result.insertId,
                name,
                email,
                phone: phone || null
            }
        });

    } catch (error) {
        console.error("Registration error:", error.message);

        res.status(500).json({
            message: "Server error during registration."
        });
    }
};

module.exports = { registerUser };
