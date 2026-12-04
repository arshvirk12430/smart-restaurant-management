
import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";

function AdminDashboard() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const token = sessionStorage.getItem("token");
  const user = JSON.parse(sessionStorage.getItem("user") || "null");

  useEffect(() => {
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
          throw new Error(data.message || "Unable to load dashboard.");
        }

        setOrders(data.orders);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (token && user?.role === "admin") {
      fetchOrders();
    } else {
      setLoading(false);
    }
  }, []);

  if (!token || user?.role !== "admin") {
    return <Navigate to="/login" replace />;
  }

  // Each order can have several item rows, so count each order only once.
  const uniqueOrders = [
    ...new Map(orders.map(order => [order.id, order])).values()
  ];

  const totalOrders = uniqueOrders.length;

  const pendingOrders = uniqueOrders.filter(
    order => order.status === "pending"
  ).length;

  const totalRevenue = uniqueOrders.reduce(
    (total, order) => total + Number(order.total_amount),
    0
  );

  return (
    <div className="container py-5">
      <h1 className="mb-2">Admin Dashboard</h1>
      <p className="text-muted mb-4">
        Welcome to Olive & Ember restaurant management.
      </p>

      {loading ? (
        <h4>Loading dashboard...</h4>
      ) : error ? (
        <div className="alert alert-danger">{error}</div>
      ) : (
        <>
          <div className="row g-4 mb-5">
            <div className="col-md-4">
              <div className="card shadow-sm p-4 h-100">
                <h6 className="text-muted">Total Orders</h6>
                <h2>{totalOrders}</h2>
              </div>
            </div>

            <div className="col-md-4">
              <div className="card shadow-sm p-4 h-100">
                <h6 className="text-muted">Pending Orders</h6>
                <h2>{pendingOrders}</h2>
              </div>
            </div>

            <div className="col-md-4">
              <div className="card shadow-sm p-4 h-100">
                <h6 className="text-muted">Total Order Revenue</h6>
                <h2>${totalRevenue.toFixed(2)}</h2>
              </div>
            </div>
          </div>

          <h3 className="mb-3">Management</h3>
<h3 className="mb-3">Management</h3>

<div className="row g-4">
  <div className="col-md-4">
    <div className="card shadow-sm p-4 h-100">
      <h4>Manage Orders</h4>
      <p>View customer orders and update their status.</p>
      <Link to="/admin/orders" className="btn btn-dark mt-auto">
        View Orders
      </Link>
    </div>
  </div>

  <div className="col-md-4">
    <div className="card shadow-sm p-4 h-100">
      <h4>Manage Menu</h4>
      <p>Add new dishes, edit prices, and manage availability.</p>
      <Link to="/admin/menu" className="btn btn-dark mt-auto">
        Manage Menu
      </Link>
    </div>
  </div>

  <div className="col-md-4">
    <div className="card shadow-sm p-4 h-100">
      <h4>Manage Reservations</h4>
      <p>View customer bookings and update reservation status.</p>
      <Link to="/admin/reservations" className="btn btn-dark mt-auto">
        View Reservations
      </Link>
    </div>
  </div>
</div>
        </>
      )}
    </div>
  );
}

export default AdminDashboard;
