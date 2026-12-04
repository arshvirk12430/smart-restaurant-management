import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import PlaceholderPage from "./pages/PlaceholderPage";
import Register from "./pages/Register";
import Login from "./pages/Login";
import Menu from "./pages/Menu";

function App() {
  return (
    <>
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
         
         <Route path="/menu" element={<Menu />} />


          <Route
            path="/cart"
            element={<PlaceholderPage title="Your Cart" description="Your selected dishes will appear here." />}
          />
          <Route
            path="/reservations"
            element={<PlaceholderPage title="Reservations" description="Book a table for your next visit." />}
          />

        <Route path="/login" element={<Login />} />

         <Route path="/register" element={<Register />} />

          <Route
            path="/my-orders"
            element={<PlaceholderPage title="My Orders" description="View your previous and current orders." />}
          />
          <Route
            path="/admin"
            element={<PlaceholderPage title="Admin Dashboard" description="Manage your restaurant from one place." />}
          />
          <Route
            path="/admin/menu"
            element={<PlaceholderPage title="Manage Menu" description="Add, edit, and remove menu items." />}
          />
          <Route
            path="/admin/orders"
            element={<PlaceholderPage title="Manage Orders" description="Review and update customer orders." />}
          />
          <Route
            path="/admin/reservations"
            element={<PlaceholderPage title="Manage Reservations" description="Review customer table reservations." />}
          />
          <Route
            path="*"
            element={<PlaceholderPage title="Page Not Found" description="The page you requested does not exist." />}
          />
        </Routes>
      </main>
      <Footer />
    </>
  );
}
export default App;