
import { useEffect, useState } from "react";

function Menu() {
    const [menuItems, setMenuItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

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

                setMenuItems(data.items);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchMenu();
    }, []);

    // Add item to cart
    const addToCart = (item) => {
        const cart = JSON.parse(localStorage.getItem("cart") || "[]");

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

        alert(`${item.name} added to cart!`);
    };

    if (loading) return <h2>Loading menu...</h2>;

    if (error) return <p>{error}</p>;

    return (
        <div className="container py-5">
            <h1 className="text-center mb-4">Our Menu</h1>

            <p className="text-center mb-5">
                Discover delicious dishes at Olive & Ember.
            </p>

            <div className="row">
                {menuItems.map((item) => (
                    <div className="col-md-4 mb-4" key={item.id}>
                        <div className="card h-100 shadow-sm">
                            <div className="card-body">
                                <h5 className="card-title">
                                    {item.name}
                                </h5>

                                <p className="card-text">
                                    {item.description}
                                </p>

                                <p className="text-muted">
                                    {item.category}
                                </p>

                                <h5>
                                    ${Number(item.price).toFixed(2)}
                                </h5>

                                <button
                                    className="btn btn-dark mt-2"
                                    onClick={() => addToCart(item)}
                                >
                                    Add to Cart
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default Menu;
