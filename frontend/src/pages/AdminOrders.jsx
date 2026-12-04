
import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";

function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const token = sessionStorage.getItem("token");
  const user = JSON.parse(sessionStorage.getItem("user") || "null");

  const fetchOrders = async () => {
    try {
      const response = await fetch(
        "http://localhost:5000/api/admin/orders",
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load orders.");
      }

      // Group order items under their order
      const grouped = Object.values(
        (data.orders || []).reduce((acc, item) => {
          if (!acc[item.id]) {
            acc[item.id] = {
              ...item,
              items: []
            };
          }

          acc[item.id].items.push({
            name: item.item_name,
            quantity: item.quantity,
            price: item.item_price
          });

          return acc;
        }, {})
      );

      setOrders(grouped);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token && user?.role === "admin") {
      fetchOrders();
    } else {
      setLoading(false);
    }
  }, []);

  const updateStatus = async (id, status) => {
    try {
      const response = await fetch(
        `http://localhost:5000/api/admin/orders/${id}/status`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ status })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update order.");
      }

      await fetchOrders();
    } catch (err) {
      alert(err.message);
    }
  };

  if (!token || user?.role !== "admin") {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="container py-5">
      <h1 className="mb-2">Manage Orders</h1>
      <p className="text-muted mb-4">
        Review customer orders and update their status.
      </p>

      {loading ? (
        <h4>Loading orders...</h4>
      ) : error ? (
        <div className="alert alert-danger">{error}</div>
      ) : orders.length === 0 ? (
        <div className="alert alert-info">
          No customer orders found.
        </div>
      ) : (
        <div className="table-responsive">
          <table className="table table-bordered table-hover align-middle">
            <thead className="table-dark">
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Items</th>
                <th>Total</th>
                <th>Status</th>
                <th>Update Status</th>
              </tr>
            </thead>

            <tbody>
              {orders.map((order) => (
                <tr key={order.id}>
                  <td>#{order.id}</td>
                  <td>
                    {order.customer_name || "Customer"}
                    <br />
                    <small>{order.customer_email}</small>
                  </td>
                  <td>
                    {order.items.map((item, index) => (
                      <div key={index}>
                        {item.name} × {item.quantity}
                      </div>
                    ))}
                  </td>
                  <td>
                    ${Number(order.total_amount).toFixed(2)}
                  </td>
                  <td>{order.status}</td>
                  <td>
                    <select
                      className="form-select"
                      value={order.status}
                      onChange={(e) =>
                        updateStatus(order.id, e.target.value)
                      }
                    >
                      <option value="pending">Pending</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="preparing">Preparing</option>
                      <option value="completed">Completed</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default AdminOrders;