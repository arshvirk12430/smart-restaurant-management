import { useEffect, useState } from "react";
import "./MyOrders.css";

function MyOrders() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                const token = sessionStorage.getItem("token");

                if (!token) {
                    throw new Error("Please log in to view your orders.");
                }

                const response = await fetch(
                    "http://localhost:5000/api/orders/my-orders",
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || "Failed to load orders.");
                }

                const groupedOrders = Object.values(
                    (data.orders || []).reduce((groups, item) => {
                        if (!groups[item.id]) {
                            groups[item.id] = {
                                id: item.id,
                                total_amount: item.total_amount,
                                status: item.status,
                                created_at: item.created_at,
                                items: []
                            };
                        }

                        groups[item.id].items.push(item);
                        return groups;
                    }, {})
                );

                setOrders(groupedOrders);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchOrders();
    }, []);

    if (loading) {
        return (
            <div className="orders-loading">
                <div className="orders-spinner"></div>
                <p>Gathering your order history...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="orders-page">
                <div className="orders-message orders-error">
                    {error}
                </div>
            </div>
        );
    }

    return (
        <div className="orders-page">
            <div className="orders-container">

                <div className="orders-heading">
                    <span className="orders-brand">OLIVE & EMBER</span>
                    <h1>My Orders</h1>
                    <p>
                        A little look back at the dishes you've enjoyed.
                    </p>
                    <div className="orders-heading-line"></div>
                </div>

                {orders.length === 0 ? (
                    <div className="orders-empty">
                        <div className="orders-empty-icon">♡</div>
                        <h2>No Orders Yet</h2>
                        <p>
                            Your next favourite meal is waiting to be discovered.
                        </p>
                        <a href="/menu" className="orders-menu-button">
                            Explore Our Menu
                        </a>
                    </div>
                ) : (
                    <div className="orders-list">
                        {orders.map(order => (
                            <div className="order-card" key={order.id}>

                                <div className="order-header">
                                    <div>
                                        <span className="order-label">
                                            ORDER NUMBER
                                        </span>
                                        <h2>#{order.id}</h2>
                                    </div>

                                    <span
                                        className={`order-status status-${String(order.status).toLowerCase()}`}
                                    >
                                        {order.status}
                                    </span>
                                </div>

                                <div className="order-date">
                                    <span>Order Date</span>
                                    <span>
                                        {new Date(order.created_at).toLocaleString()}
                                    </span>
                                </div>

                                <div className="order-divider"></div>

                                <h3 className="ordered-items-title">
                                    Ordered Items
                                </h3>

                                <div className="ordered-items">
                                    {order.items.map((item, index) => (
                                        <div
                                            key={`${item.id}-${index}`}
                                            className="ordered-item"
                                        >
                                            <div>
                                                <span className="ordered-item-name">
                                                    {item.item_name}
                                                </span>
                                                <span className="ordered-item-quantity">
                                                    Quantity: {item.quantity}
                                                </span>
                                            </div>

                                            <span className="ordered-item-price">
                                                ${(
                                                    Number(item.price) *
                                                    item.quantity
                                                ).toFixed(2)}
                                            </span>
                                        </div>
                                    ))}
                                </div>

                                <div className="order-total">
                                    <span>Total Amount</span>
                                    <strong>
                                        ${Number(order.total_amount).toFixed(2)}
                                    </strong>
                                </div>

                            </div>
                        ))}
                    </div>
                )}

            </div>
        </div>
    );
}

export default MyOrders;