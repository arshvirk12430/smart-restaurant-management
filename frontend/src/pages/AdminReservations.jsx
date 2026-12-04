
import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";

function AdminReservations() {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const token = sessionStorage.getItem("token");
  const user = JSON.parse(sessionStorage.getItem("user") || "null");

  const fetchReservations = async () => {
    try {
      const response = await fetch(
        "http://localhost:5000/api/admin/reservations",
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load reservations.");
      }

      setReservations(data.reservations || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token && user?.role === "admin") {
      fetchReservations();
    } else {
      setLoading(false);
    }
  }, []);

  const updateStatus = async (id, status) => {
    try {
      const response = await fetch(
        `http://localhost:5000/api/admin/reservations/${id}/status`,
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
        throw new Error(data.message || "Unable to update reservation.");
      }

      await fetchReservations();
    } catch (err) {
      alert(err.message);
    }
  };

  if (!token || user?.role !== "admin") {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="container py-5">
      <h1 className="mb-2">Manage Reservations</h1>
      <p className="text-muted mb-4">
        View customer bookings and manage their reservation status.
      </p>

      {loading ? (
        <h4>Loading reservations...</h4>
      ) : error ? (
        <div className="alert alert-danger">{error}</div>
      ) : reservations.length === 0 ? (
        <div className="alert alert-info">
          No customer reservations found.
        </div>
      ) : (
        <div className="table-responsive">
          <table className="table table-bordered table-hover align-middle">
            <thead className="table-dark">
              <tr>
                <th>ID</th>
                <th>Customer</th>
                <th>Email</th>
                <th>Date</th>
                <th>Time</th>
                <th>Guests</th>
                <th>Special Requests</th>
                <th>Status</th>
                <th>Update Status</th>
              </tr>
            </thead>

            <tbody>
              {reservations.map((reservation) => (
                <tr key={reservation.id}>
                  <td>{reservation.id}</td>
                  <td>{reservation.customer_name}</td>
                  <td>{reservation.customer_email}</td>
                  <td>
                    {String(reservation.reservation_date).slice(0, 10)}
                  </td>
                  <td>
                    {String(reservation.reservation_time).slice(0, 5)}
                  </td>
                  <td>{reservation.guests}</td>
                  <td>{reservation.special_requests || "None"}</td>
                  <td>
                    <span
                      className={`badge ${
                        reservation.status === "confirmed"
                          ? "bg-success"
                          : reservation.status === "cancelled"
                          ? "bg-danger"
                          : "bg-warning text-dark"
                      }`}
                    >
                      {reservation.status}
                    </span>
                  </td>
                  <td>
                    <select
                      className="form-select"
                      value={reservation.status}
                      onChange={(e) =>
                        updateStatus(reservation.id, e.target.value)
                      }
                    >
                      <option value="pending">Pending</option>
                      <option value="confirmed">Confirmed</option>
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

export default AdminReservations;
