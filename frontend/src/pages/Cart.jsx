
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./Cart.css";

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
    <div className="cart-page">
      <div className="cart-container">

        <div className="cart-brand">OLIVE & EMBER</div>

        <h1 className="cart-title">Your Shopping Cart</h1>

        <p className="cart-subtitle">
          Your favourite dishes, ready to be enjoyed.
        </p>

        {message && (
          <div className="cart-message cart-success">
            {message}
          </div>
        )}

        {error && (
          <div className="cart-message cart-error">
            {error}
          </div>
        )}

        {cartItems.length === 0 ? (

          <div className="empty-cart">
            <div className="empty-cart-icon">🛍️</div>

            <h2>Your Cart is Empty</h2>

            <p>
              Looks like you haven't added anything delicious yet.
              Explore our menu and find your favourites!
            </p>

            <Link to="/menu" className="explore-button">
              Explore Our Menu
            </Link>
          </div>

        ) : (

          <>
            {cartItems.map(item => (
              <div className="cart-item" key={item.id}>

                <div className="cart-item-info">
                  <h5>{item.name}</h5>

                  <p className="cart-item-price">
                    ${Number(item.price).toFixed(2)} each
                  </p>
                </div>

                <div className="cart-actions">

                  <button
                    className="quantity-button"
                    onClick={() => changeQuantity(item.id, -1)}
                    aria-label={`Decrease ${item.name} quantity`}
                  >
                    −
                  </button>

                  <span className="quantity-number">
                    {item.quantity}
                  </span>

                  <button
                    className="quantity-button"
                    onClick={() => changeQuantity(item.id, 1)}
                    aria-label={`Increase ${item.name} quantity`}
                  >
                    +
                  </button>

                  <button
                    className="remove-button"
                    onClick={() => removeItem(item.id)}
                  >
                    Remove
                  </button>

                </div>

              </div>
            ))}

            <div className="cart-summary">

              <p className="cart-summary-label">
                Order Summary
              </p>

              <h3 className="cart-total">
                Total: ${total.toFixed(2)}
              </h3>

              <button
                className="checkout-button"
                onClick={handleCheckout}
                disabled={loading}
              >
                {loading ? "Placing Order..." : "Proceed to Checkout"}
              </button>

            </div>
          </>
        )}

      </div>
    </div>
  );
}

export default Cart;
