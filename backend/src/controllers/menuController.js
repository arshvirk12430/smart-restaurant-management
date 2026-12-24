
const pool = require("../config/db");

// Get all available menu items
const getMenuItems = async (req, res) => {
    try {
        const [items] = await pool.query(
            "SELECT * FROM menu_items WHERE is_available = TRUE ORDER BY category, name"
        );

        res.status(200).json({
            message: "Menu items retrieved successfully!",
            items
        });

    } catch (error) {
        console.error("Menu error:", error.message);

        res.status(500).json({
            message: "Server error while retrieving menu."
        });
    }
};

module.exports = { getMenuItems };
