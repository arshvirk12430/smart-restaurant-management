import { useEffect, useRef, useState } from "react";
import "./Menu.css";

function Menu() {
    const [menuItems, setMenuItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [message, setMessage] = useState(null);

    const messageTimer = useRef(null);

    const showMessage = (text, type = "success") => {
        setMessage({ text, type });

        if (messageTimer.current) {
            clearTimeout(messageTimer.current);
        }

        messageTimer.current = setTimeout(() => {
            setMessage(null);
        }, 3000);
    };

    useEffect(() => {
        const fetchMenu = async () => {
            try {
                const response = await fetch(
                    "http://localhost:5000/api/menu"
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || "Failed to load menu.");
                }

                setMenuItems(data.items || []);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchMenu();

        return () => {
            if (messageTimer.current) {
                clearTimeout(messageTimer.current);
            }
        };
    }, []);

    const addToCart = (item) => {
        try {
            const cart = JSON.parse(
                localStorage.getItem("cart") || "[]"
            );

            const existingItem = cart.find(
                cartItem => cartItem.id === item.id
            );

            if (existingItem) {
                existingItem.quantity += 1;
            } else {
                cart.push({
                    ...item,
                    quantity: 1
                });
            }

            localStorage.setItem("cart", JSON.stringify(cart));

            showMessage(`${item.name} added to cart!`, "success");
        } catch (err) {
            showMessage(
                "Unable to add this item to your cart.",
                "error"
            );
        }
    };

    if (loading) {
        return (
            <div className="menu-loading">
                <div className="menu-spinner"></div>
                <p>Preparing our delicious menu...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="menu-page">
                <p className="menu-message menu-error">{error}</p>
            </div>
        );
    }

    return (
        <div className="menu-page">
            <div className="menu-container">

                <div className="menu-heading">
                    <span className="menu-brand">OLIVE & EMBER</span>

                    <h1>Our Menu</h1>

                    <p>
                        Thoughtfully prepared dishes, fresh ingredients,
                        and unforgettable flavours.
                    </p>

                    <div className="menu-heading-line"></div>
                </div>

                {message && (
                    <div
                        className={`menu-message ${
                            message.type === "success"
                                ? "menu-success"
                                : "menu-error"
                        }`}
                        role="status"
                    >
                        {message.text}
                    </div>
                )}

                {menuItems.length === 0 ? (
                    <div className="menu-empty">
                        <h3>Our menu is being prepared.</h3>
                        <p>Please check back soon for something delicious.</p>
                    </div>
                ) : (
                    <div className="menu-grid">
                        {menuItems.map((item) => (
                            <div className="menu-card" key={item.id}>
                                <div className="menu-card-content">
                                    <span className="menu-category">
                                        {item.category}
                                    </span>

                                    <h2>{item.name}</h2>

                                    <p className="menu-description">
                                        {item.description}
                                    </p>

                                    <div className="menu-card-bottom">
                                        <span className="menu-price">
                                            ${Number(item.price).toFixed(2)}
                                        </span>

                                        <button
                                            className="menu-add-button"
                                            onClick={() => addToCart(item)}
                                        >
                                            Add to Cart
                                            <span>+</span>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

            </div>
        </div>
    );
}

export default Menu;