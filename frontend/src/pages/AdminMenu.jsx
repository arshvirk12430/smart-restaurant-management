
import { useEffect, useRef, useState } from "react";
import { Navigate } from "react-router-dom";

const emptyForm = {
  name: "",
  description: "",
  price: "",
  category: "",
  image_url: "",
  is_available: true
};

function AdminMenu() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [pendingDeleteId, setPendingDeleteId] = useState(null);

  const messageTimer = useRef(null);

  const token = sessionStorage.getItem("token");
  const user = JSON.parse(sessionStorage.getItem("user") || "null");

  // Show an inline message for 3 seconds
  const showMessage = (text, type = "success") => {
    setMessage({ text, type });

    if (messageTimer.current) {
      clearTimeout(messageTimer.current);
    }

    messageTimer.current = setTimeout(() => {
      setMessage(null);
    }, 3000);
  };

  // Fetch all menu items
  const fetchItems = async () => {
    try {
      const response = await fetch(
        "http://localhost:5000/api/admin/menu",
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load menu.");
      }

      setItems(data.items || []);
      setError("");
      return true;

    } catch (err) {
      setError(err.message);
      return false;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token && user?.role === "admin") {
      fetchItems();
    } else {
      setLoading(false);
    }

    return () => {
      if (messageTimer.current) {
        clearTimeout(messageTimer.current);
      }
    };
  }, []);

  // Handle form changes
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((previousForm) => ({
      ...previousForm,
      [name]: type === "checkbox" ? checked : value
    }));
  };

  // Add or edit menu item
  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage(null);
    setError("");

    try {
      const url = editingId
        ? `http://localhost:5000/api/admin/menu/${editingId}`
        : "http://localhost:5000/api/admin/menu";

      const response = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          ...form,
          price: Number(form.price)
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save menu item.");
      }

      const successMessage = data.message ||
        (editingId
          ? "Menu item updated successfully!"
          : "Menu item added successfully!");

      setForm(emptyForm);
      setEditingId(null);

      const refreshed = await fetchItems();

      if (refreshed) {
        showMessage(successMessage, "success");
      }

    } catch (err) {
      showMessage(err.message, "error");
    }
  };

  // Load item into edit form
  const handleEdit = (item) => {
    setEditingId(item.id);

    setForm({
      name: item.name || "",
      description: item.description || "",
      price: item.price,
      category: item.category || "",
      image_url: item.image_url || "",
      is_available: Boolean(item.is_available)
    });

    setMessage(null);
    setError("");
    setPendingDeleteId(null);

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Show inline removal confirmation
  const handleDelete = (id) => {
    setPendingDeleteId(id);
    setMessage(null);
    setError("");
  };

  // Confirm removal
  const confirmDelete = async (id) => {
    try {
      const response = await fetch(
        `http://localhost:5000/api/admin/menu/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to remove item.");
      }

      setPendingDeleteId(null);

      const refreshed = await fetchItems();

      if (refreshed) {
        showMessage(
          data.message || "Menu item removed successfully!",
          "success"
        );
      }

    } catch (err) {
      setPendingDeleteId(null);
      showMessage(err.message, "error");
    }
  };

  // Cancel editing
  const cancelEdit = () => {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
    setMessage(null);
  };

  if (!token || user?.role !== "admin") {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="container py-5">
      <h1 className="mb-2">Manage Menu</h1>

      <p className="text-muted mb-4">
        Add, edit, and manage restaurant menu items.
      </p>

      {/* Inline success and error messages */}
      {message && (
        <div
          className={`alert ${
            message.type === "success"
              ? "alert-success"
              : "alert-danger"
          } text-center`}
          role="status"
        >
          {message.text}
        </div>
      )}

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      {/* Add and Edit Form */}
      <div className="card shadow-sm p-4 mb-5">
        <h3 className="mb-3">
          {editingId ? "Edit Menu Item" : "Add New Menu Item"}
        </h3>

        <form onSubmit={handleSubmit}>
          <div className="row g-3">

            <div className="col-md-6">
              <label className="form-label">Dish Name</label>
              <input
                className="form-control"
                name="name"
                value={form.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="col-md-6">
              <label className="form-label">Category</label>
              <input
                className="form-control"
                name="category"
                value={form.category}
                onChange={handleChange}
                placeholder="Pizza, Burgers, Drinks..."
                required
              />
            </div>

            <div className="col-md-6">
              <label className="form-label">Price ($)</label>
              <input
                type="number"
                min="0"
                step="0.01"
                className="form-control"
                name="price"
                value={form.price}
                onChange={handleChange}
                required
              />
            </div>

            <div className="col-md-6">
              <label className="form-label">Image URL</label>
              <input
                className="form-control"
                name="image_url"
                value={form.image_url}
                onChange={handleChange}
              />
            </div>

            <div className="col-12">
              <label className="form-label">Description</label>
              <textarea
                className="form-control"
                name="description"
                rows="3"
                value={form.description}
                onChange={handleChange}
              />
            </div>

            {editingId && (
              <div className="col-12">
                <label className="form-check-label">
                  <input
                    type="checkbox"
                    className="form-check-input me-2"
                    name="is_available"
                    checked={form.is_available}
                    onChange={handleChange}
                  />
                  Available to customers
                </label>
              </div>
            )}

            <div className="col-12">
              <button className="btn btn-dark me-2" type="submit">
                {editingId ? "Save Changes" : "Add Menu Item"}
              </button>

              {editingId && (
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={cancelEdit}
                >
                  Cancel
                </button>
              )}
            </div>

          </div>
        </form>
      </div>

      {/* Existing Menu Items */}
      <h3 className="mb-3">Existing Menu Items</h3>

      {loading ? (
        <p>Loading menu items...</p>
      ) : items.length === 0 ? (
        <p>No menu items found.</p>
      ) : (
        <div className="table-responsive">
          <table className="table table-bordered table-hover align-middle">

            <thead className="table-dark">
              <tr>
                <th>Dish</th>
                <th>Category</th>
                <th>Price</th>
                <th>Availability</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {items.map((item) => (
                <tr key={item.id}>
                  <td>
                    <strong>{item.name}</strong>
                    <br />
                    <small>{item.description}</small>
                  </td>

                  <td>{item.category}</td>

                  <td>
                    ${Number(item.price).toFixed(2)}
                  </td>

                  <td>
                    {item.is_available ? "Available" : "Unavailable"}
                  </td>

                  <td>
                    {pendingDeleteId === item.id ? (
                      <div className="p-2 border rounded">
                        <p className="mb-2">
                          Remove <strong>{item.name}</strong> from the
                          customer menu?
                        </p>

                        <button
                          className="btn btn-sm btn-danger me-2 mb-1"
                          onClick={() => confirmDelete(item.id)}
                        >
                          Yes, Remove
                        </button>

                        <button
                          className="btn btn-sm btn-secondary mb-1"
                          onClick={() => setPendingDeleteId(null)}
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <>
                        <button
                          className="btn btn-sm btn-primary me-2 mb-1"
                          onClick={() => handleEdit(item)}
                        >
                          Edit
                        </button>

                        <button
                          className="btn btn-sm btn-danger mb-1"
                          onClick={() => handleDelete(item.id)}
                        >
                          Remove
                        </button>
                      </>
                    )}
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

export default AdminMenu;
