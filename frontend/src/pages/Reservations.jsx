
import { useEffect, useState } from "react";
import "./Reservations.css";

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
        setReservations(data.reservations || []);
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
        throw new Error(data.message || "Reservation failed.");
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

      await fetchReservations();

    } catch (err) {
      setError(err.message || "Unable to create reservation.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="reservation-page">

      {/* RESERVATION FORM */}

      <div className="reservation-card">

        <div className="reservation-brand">
          OLIVE & EMBER
        </div>

        <h1>Reserve Your Table</h1>

        <p className="reservation-subtitle">
          An unforgettable dining experience awaits.
          Book your table and let us take care of the rest.
        </p>

        {message && (
          <div className="reservation-message reservation-success">
            {message}
          </div>
        )}

        {error && (
          <div className="reservation-message reservation-error">
            {error}
          </div>
        )}

        <form
          className="reservation-form"
          onSubmit={handleSubmit}
        >

          <div className="reservation-form-row">

            <div className="reservation-form-group">
              <label>Reservation Date</label>
              <input
                type="date"
                name="reservation_date"
                value={form.reservation_date}
                onChange={handleChange}
                min={new Date().toLocaleDateString("en-CA")}
                required
              />
            </div>

            <div className="reservation-form-group">
              <label>Reservation Time</label>
              <input
                type="time"
                name="reservation_time"
                value={form.reservation_time}
                onChange={handleChange}
                required
              />
            </div>

          </div>

          <div className="reservation-form-group">
            <label>Number of Guests</label>
            <select
              name="guests"
              value={form.guests}
              onChange={handleChange}
              required
            >
              {Array.from({ length: 20 }, (_, i) => i + 1).map((number) => (
                <option key={number} value={number}>
                  {number} {number === 1 ? "Guest" : "Guests"}
                </option>
              ))}
            </select>
          </div>

          <div className="reservation-form-group">
            <label>Special Requests</label>
            <textarea
              name="special_requests"
              rows="4"
              placeholder="Birthday celebration, window seating, dietary requirements..."
              value={form.special_requests}
              onChange={handleChange}
            />
          </div>

          <button
            type="submit"
            className="reservation-submit"
            disabled={loading}
          >
            {loading ? "Booking Your Table..." : "Confirm Reservation"}
          </button>

        </form>

        {!token && (
          <p className="reservation-login-note">
            Please log in to book your table.
          </p>
        )}

      </div>

      {/* MY RESERVATIONS */}

      <div className="my-reservations">

        <h2>My Reservations</h2>

        <p className="reservation-history-subtitle">
          Your upcoming and previous dining experiences.
        </p>

        {!token ? (
          <div className="reservation-empty">
            Please log in to view your reservations.
          </div>
        ) : reservations.length === 0 ? (
          <div className="reservation-empty">
            You have no reservations yet. Your bookings will appear here.
          </div>
        ) : (
          <div className="reservation-list">

            {reservations.map((reservation) => (
              <div
                className="reservation-item"
                key={reservation.id}
              >

                <div className="reservation-item-header">
                  <h3>Reservation #{reservation.id}</h3>

                  <span className={`reservation-status status-${reservation.status}`}>
                    {reservation.status}
                  </span>
                </div>

                <div className="reservation-details">

                  <p>
                    <strong>Date:</strong>{" "}
                    {new Date(reservation.reservation_date).toLocaleDateString()}
                  </p>

                  <p>
                    <strong>Time:</strong>{" "}
                    {String(reservation.reservation_time).slice(0, 5)}
                  </p>

                  <p>
                    <strong>Guests:</strong>{" "}
                    {reservation.guests}
                  </p>

                  {reservation.special_requests && (
                    <p>
                      <strong>Special Requests:</strong>{" "}
                      {reservation.special_requests}
                    </p>
                  )}

                </div>

              </div>
            ))}

          </div>
        )}

      </div>

    </div>
  );
}

export default Reservations;
