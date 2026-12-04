
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

function Cart() {
    const [cartItems, setCartItems] = useState([]);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const savedCart = JSON.parse(
            localStorage.getItem("cart") || "[]"
        );
        setCartItems(savedCart);
    }, []);

    const updateCart = (updatedItems) => {
        setCartItems(updatedItems);
        localStorage.setItem("cart", JSON.stringify(updatedItems));
    };

    const changeQuantity = (id, amount) => {
        const updatedItems = cartItems
            .map(item =>
                item.id === id
                    ? { ...item, quantity: item.quantity + amount }
                    : item
            )
            .filter(item => item.quantity > 0);

        updateCart(updatedItems);
    };

    const removeItem = (id) => {
        updateCart(cartItems.filter(item => item.id !== id));
    };

    const total = cartItems.reduce(
        (sum, item) => sum + Number(item.price) * item.quantity,
        0
    );

    const handleCheckout = async () => {
        setMessage("");
        setError("");

        const token = sessionStorage.getItem("token");

        if (!token) {
            setError("Please log in before placing your order.");
            return;
        }

        if (cartItems.length === 0) {
            setError("Your cart is empty.");
            return;
        }

        setLoading(true);

        try {
            const response = await fetch(
                "http://localhost:5000/api/orders",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        items: cartItems.map(item => ({
                            menu_item_id: item.id,
                            quantity: item.quantity
                        }))
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Order failed.");
            }

            localStorage.removeItem("cart");
            setCartItems([]);

            setMessage(
                `Order placed successfully! Your order number is ${data.orderId}. Total: $${Number(data.totalAmount).toFixed(2)}`
            );

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container py-5">
            <h1 className="text-center mb-4">Your Shopping Cart</h1>

            {message && (
                <div className="alert alert-success">{message}</div>
            )}

            {error && (
                <div className="alert alert-danger">{error}</div>
            )}

            {cartItems.length === 0 ? (
                <div className="text-center">
                    <p>Your cart is currently empty.</p>
                    <Link to="/menu" className="btn btn-dark">
                        Explore Menu
                    </Link>
                </div>
            ) : (
                <>
                    {cartItems.map(item => (
                        <div className="card mb-3 p-3" key={item.id}>
                            <div className="d-flex justify-content-between align-items-center flex-wrap gap-3">
                                <div>
                                    <h5>{item.name}</h5>
                                    <p>${Number(item.price).toFixed(2)}</p>
                                </div>

                                <div className="d-flex align-items-center gap-2">
                                    <button
                                        className="btn btn-outline-dark"
                                        onClick={() => changeQuantity(item.id, -1)}
                                    >
                                        -
                                    </button>

                                    <span>{item.quantity}</span>

                                    <button
                                        className="btn btn-outline-dark"
                                        onClick={() => changeQuantity(item.id, 1)}
                                    >
                                        +
                                    </button>

                                    <button
                                        className="btn btn-danger"
                                        onClick={() => removeItem(item.id)}
                                    >
                                        Remove
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}

                    <h3 className="text-end mt-4">
                        Total: ${total.toFixed(2)}
                    </h3>

                    <div className="text-end">
                        <button
                            className="btn btn-dark mt-3"
                            onClick={handleCheckout}
                            disabled={loading}
                        >
                            {loading ? "Placing Order..." : "Proceed to Checkout"}
                        </button>
                    </div>
                </>
            )}
        </div>
    );
}

export default Cart;
