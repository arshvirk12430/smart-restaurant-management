
import { useEffect, useState } from "react";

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
          throw new Error(data.message);
        }

        // Group individual item rows under their order ID
        const groupedOrders = Object.values(
          data.orders.reduce((groups, item) => {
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

  if (loading) return <h2>Loading your orders...</h2>;
  if (error) return <p>{error}</p>;

  return (
    <div className="container py-5">
      <h1 className="text-center mb-4">My Orders</h1>

      {orders.length === 0 ? (
        <p className="text-center">
          You haven't placed any orders yet.
        </p>
      ) : (
        orders.map(order => (
          <div className="card mb-4 p-4" key={order.id}>
            <h4>Order #{order.id}</h4>

            <p>
              Date: {new Date(order.created_at).toLocaleString()}
            </p>

            <p>Status: {order.status}</p>

            <hr />

            <h5>Ordered Items</h5>

            {order.items.map((item, index) => (
              <div key={index} className="d-flex justify-content-between mb-2">
                <span>
                  {item.item_name} × {item.quantity}
                </span>

                <span>
                  ${(Number(item.price) * item.quantity).toFixed(2)}
                </span>
              </div>
            ))}

            <hr />

            <h5 className="text-end">
              Total: ${Number(order.total_amount).toFixed(2)}
            </h5>
          </div>
        ))
      )}
    </div>
  );
}

export default MyOrders;
