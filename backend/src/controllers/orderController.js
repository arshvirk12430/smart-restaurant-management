
const pool = require("../config/db");

// Place a customer order
const createOrder = async (req, res) => {
    const connection = await pool.getConnection();

    try {
        const { items } = req.body;
        const userId = req.user.id;

        if (!Array.isArray(items) || items.length === 0) {
            return res.status(400).json({
                message: "Your cart is empty."
            });
        }

        for (const item of items) {
            if (
                !Number.isInteger(Number(item.menu_item_id)) ||
                !Number.isInteger(Number(item.quantity)) ||
                Number(item.menu_item_id) <= 0 ||
                Number(item.quantity) <= 0
            ) {
                return res.status(400).json({
                    message: "Invalid menu item or quantity."
                });
            }
        }

        await connection.beginTransaction();

        let totalAmount = 0;
        const orderItems = [];

        for (const item of items) {
            const [menuItems] = await connection.query(
                `SELECT id, price, is_available
                 FROM menu_items
                 WHERE id = ?
                 FOR UPDATE`,
                [item.menu_item_id]
            );

            if (
                menuItems.length === 0 ||
                !menuItems[0].is_available
            ) {
                throw new Error(
                    `Menu item ${item.menu_item_id} is unavailable.`
                );
            }

            const price = Number(menuItems[0].price);
            const quantity = Number(item.quantity);

            totalAmount += price * quantity;

            orderItems.push({
                menu_item_id: menuItems[0].id,
                quantity,
                price
            });
        }

        const [orderResult] = await connection.query(
            `INSERT INTO orders (user_id, total_amount)
             VALUES (?, ?)`,
            [userId, totalAmount]
        );

        const orderId = orderResult.insertId;

        for (const item of orderItems) {
            await connection.query(
                `INSERT INTO order_items
                 (order_id, menu_item_id, quantity, price)
                 VALUES (?, ?, ?, ?)`,
                [
                    orderId,
                    item.menu_item_id,
                    item.quantity,
                    item.price
                ]
            );
        }

        await connection.commit();

        res.status(201).json({
            message: "Order placed successfully!",
            orderId,
            totalAmount
        });

    } catch (error) {
        await connection.rollback();

        console.error("Order error:", error.message);

        res.status(400).json({
            message: error.message || "Unable to place order."
        });

    } finally {
        connection.release();
    }
};

const getMyOrders = async (req, res) => {
    try {
        const userId = req.user.id;

        const [orders] = await pool.query(
            `SELECT
                o.id,
                o.total_amount,
                o.status,
                o.created_at,
                oi.quantity,
                oi.price,
                m.name AS item_name
            FROM orders o
            LEFT JOIN order_items oi ON o.id = oi.order_id
            LEFT JOIN menu_items m ON oi.menu_item_id = m.id
            WHERE o.user_id = ?
            ORDER BY o.created_at DESC`,
            [userId]
        );

        res.status(200).json({
            message: "Order history retrieved successfully!",
            orders
        });

    } catch (error) {
        console.error("Order history error:", error.message);

        res.status(500).json({
            message: "Unable to retrieve order history."
        });
    }
};
module.exports = {
    createOrder,
    getMyOrders
};
