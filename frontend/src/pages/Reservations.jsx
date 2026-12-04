
import { useEffect, useState } from "react";

function Reservations() {
  const [form, setForm] = useState({
    reservation_date: "",
    reservation_time: "",
    guests: "2",
    special_requests: ""
  });

  const [reservations, setReservations] = useState([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const token = sessionStorage.getItem("token");

  const fetchReservations = async () => {
    try {
      if (!token) return;

      const response = await fetch(
        "http://localhost:5000/api/reservations/my-reservations",
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (response.ok) {
        setReservations(data.reservations);
      }
    } catch (err) {
      console.error("Could not load reservations:", err);
    }
  };

  useEffect(() => {
    fetchReservations();
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    if (!token) {
      setError("Please log in before making a reservation.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        "http://localhost:5000/api/reservations",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify(form)
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message);
      }

      setMessage(
        `Reservation created successfully! Your reservation number is ${data.reservationId}.`
      );

      setForm({
        reservation_date: "",
        reservation_time: "",
        guests: "2",
        special_requests: ""
      });

      fetchReservations();

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-5">
      <h1 className="text-center mb-3">Reserve a Table</h1>

      <p className="text-center mb-4">
        Join us at Olive & Ember for a memorable dining experience.
      </p>

      <div className="card shadow-sm p-4 mx-auto" style={{ maxWidth: "600px" }}>
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label">Reservation Date</label>
            <input
              type="date"
              name="reservation_date"
              className="form-control"
              value={form.reservation_date}
              onChange={handleChange}
              min={new Date().toLocaleDateString("en-CA")}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Reservation Time</label>
            <input
              type="time"
              name="reservation_time"
              className="form-control"
              value={form.reservation_time}
              onChange={handleChange}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Number of Guests</label>
            <input
              type="number"
              name="guests"
              className="form-control"
              min="1"
              max="20"
              value={form.guests}
              onChange={handleChange}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Special Requests</label>
            <textarea
              name="special_requests"
              className="form-control"
              rows="3"
              placeholder="Any special requests?"
              value={form.special_requests}
              onChange={handleChange}
            />
          </div>

          <button
            type="submit"
            className="btn btn-dark w-100"
            disabled={loading}
          >
            {loading ? "Booking..." : "Confirm Reservation"}
          </button>
        </form>

        {message && (
          <div className="alert alert-success mt-3">{message}</div>
        )}

        {error && (
          <div className="alert alert-danger mt-3">{error}</div>
        )}
      </div>

      <div className="mt-5">
        <h2 className="text-center mb-4">My Reservations</h2>

        {!token ? (
          <p className="text-center">Please log in to view your reservations.</p>
        ) : reservations.length === 0 ? (
          <p className="text-center">You have no reservations yet.</p>
        ) : (
          reservations.map((reservation) => (
            <div className="card p-3 mb-3" key={reservation.id}>
              <h5>Reservation #{reservation.id}</h5>
              <p>Date: {new Date(reservation.reservation_date).toLocaleDateString()}</p>
              <p>Time: {String(reservation.reservation_time).slice(0, 5)}</p>
              <p>Guests: {reservation.guests}</p>
              <p>Status: {reservation.status}</p>
              {reservation.special_requests && (
                <p>Special Requests: {reservation.special_requests}</p>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default Reservations;
