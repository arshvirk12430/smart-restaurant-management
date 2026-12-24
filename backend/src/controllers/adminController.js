
const pool = require("../config/db");

// Get all customer orders
const getAllOrders = async (req, res) => {
    try {
        const [orders] = await pool.query(`
            SELECT
                o.id,
                o.user_id,
                u.name AS customer_name,
                u.email,
                o.total_amount,
                o.status,
                o.created_at,
                oi.menu_item_id,
                m.name AS item_name,
                oi.quantity,
                oi.price
            FROM orders o
            JOIN users u ON o.user_id = u.id
            LEFT JOIN order_items oi ON o.id = oi.order_id
            LEFT JOIN menu_items m ON oi.menu_item_id = m.id
            ORDER BY o.created_at DESC
        `);

        res.status(200).json({
            message: "Orders retrieved successfully!",
            orders
        });

    } catch (error) {
        console.error("Admin orders error:", error.message);
        res.status(500).json({
            message: "Unable to retrieve orders."
        });
    }
};

// Update an order's status
const updateOrderStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const { id } = req.params;

        const allowedStatuses = [
            "pending",
            "confirmed",
            "preparing",
            "completed",
            "cancelled"
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                message: "Invalid order status."
            });
        }

        const [result] = await pool.query(
            "UPDATE orders SET status = ? WHERE id = ?",
            [status, id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Order not found."
            });
        }

        res.status(200).json({
            message: "Order status updated successfully!"
        });

    } catch (error) {
        console.error("Update order error:", error.message);
        res.status(500).json({
            message: "Unable to update order status."
        });
    }
};
// Get all customer reservations (Admin)
const getAllReservations = async (req, res) => {
  try {
    const [reservations] = await pool.query(`
      SELECT
        r.id,
        r.user_id,
        u.name AS customer_name,
        u.email AS customer_email,
        r.reservation_date,
        r.reservation_time,
        r.guests,
        r.special_requests,
        r.status
      FROM reservations r
      JOIN users u ON r.user_id = u.id
      ORDER BY r.reservation_date DESC, r.reservation_time DESC
    `);

    res.status(200).json({ reservations });
  } catch (error) {
    console.error("Get reservations error:", error);
    res.status(500).json({ message: "Unable to load reservations." });
  }
};

// Update reservation status (Admin)
const updateReservationStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const allowedStatuses = ["pending", "confirmed", "cancelled"];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid reservation status." });
    }

    const [result] = await pool.query(
      "UPDATE reservations SET status = ? WHERE id = ?",
      [status, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Reservation not found." });
    }

    res.status(200).json({ message: "Reservation status updated successfully." });
  } catch (error) {
    console.error("Update reservation error:", error);
    res.status(500).json({ message: "Unable to update reservation." });
  }
};


// Get all menu items, including unavailable items
const getAdminMenuItems = async (req, res) => {
  try {
    const [items] = await pool.query(
      "SELECT * FROM menu_items ORDER BY id DESC"
    );

    res.json({ items });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Unable to load menu items." });
  }
};

// Add a menu item
const createMenuItem = async (req, res) => {
  try {
    const {
      name,
      description,
      price,
      category,
      image_url
    } = req.body;

    if (
      !name?.trim() ||
      price === undefined ||
      price === "" ||
      !category?.trim()
    ) {
      return res.status(400).json({
        message: "Name, price, and category are required."
      });
    }

    if (!Number.isFinite(Number(price)) || Number(price) < 0) {
      return res.status(400).json({
        message: "Please enter a valid price."
      });
    }

    const [result] = await pool.query(
      `INSERT INTO menu_items
       (name, description, price, category, image_url, is_available)
       VALUES (?, ?, ?, ?, ?, 1)`,
      [
        name.trim(),
        description || "",
        Number(price),
        category.trim(),
        image_url || ""
      ]
    );

    res.status(201).json({
      message: "Menu item added successfully.",
      itemId: result.insertId
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Unable to add menu item." });
  }
};

// Edit a menu item
const updateMenuItem = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      name,
      description,
      price,
      category,
      image_url,
      is_available
    } = req.body;

    if (
      !name?.trim() ||
      price === undefined ||
      price === "" ||
      !category?.trim() ||
      !Number.isFinite(Number(price)) ||
      Number(price) < 0
    ) {
      return res.status(400).json({
        message: "Please provide valid menu item details."
      });
    }

    const [result] = await pool.query(
      `UPDATE menu_items
       SET name = ?, description = ?, price = ?,
           category = ?, image_url = ?, is_available = ?
       WHERE id = ?`,
      [
        name.trim(),
        description || "",
        Number(price),
        category.trim(),
        image_url || "",
        is_available ? 1 : 0,
        id
      ]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Menu item not found." });
    }

    res.json({ message: "Menu item updated successfully." });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Unable to update menu item." });
  }
};

// Remove a menu item from the customer-facing menu
const deleteMenuItem = async (req, res) => {
  try {
    const { id } = req.params;

    // Soft delete: preserve old order history
    const [result] = await pool.query(
      "UPDATE menu_items SET is_available = 0 WHERE id = ?",
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Menu item not found." });
    }

    res.json({ message: "Menu item removed from the menu." });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Unable to remove menu item." });
  }
};

module.exports = {
  getAllOrders,
  updateOrderStatus,
  getAllReservations,
  updateReservationStatus,
  getAdminMenuItems,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem
};