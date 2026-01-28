import { useEffect, useState } from "react";
import axios from "axios";

function App() {
  const [customers, setCustomers] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    notes: "",
  });

  // -----------------------------
  // Fetch all customers
  // -----------------------------
  const fetchCustomers = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/customers");
      setCustomers(res.data);
    } catch (error) {
      console.error("Error fetching customers", error);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  // -----------------------------
  // Form handlers
  // -----------------------------
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const startAdd = () => {
    setSelectedCustomer(null);
    setFormData({ name: "", email: "", phone: "", notes: "" });
    setShowForm(true);
  };

  const startEdit = (customer) => {
    setSelectedCustomer(customer);
    setFormData({
      name: customer.name,
      email: customer.email,
      phone: customer.phone || "",
      notes: customer.notes || "",
    });
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (selectedCustomer) {
        // Update
        await axios.put(
          `http://localhost:5000/api/customers/${selectedCustomer._id}`,
          formData
        );
      } else {
        // Create
        await axios.post("http://localhost:5000/api/customers", formData);
      }

      setShowForm(false);
      setSelectedCustomer(null);
      setFormData({ name: "", email: "", phone: "", notes: "" });
      fetchCustomers();
    } catch (error) {
      console.error("Error saving customer", error);
    }
  };

  const deleteCustomer = async (id) => {
    if (!window.confirm("Delete this customer?")) return;
    try {
      await axios.delete(`http://localhost:5000/api/customers/${id}`);
      setSelectedCustomer(null);
      fetchCustomers();
    } catch (error) {
      console.error("Error deleting customer", error);
    }
  };

  // -----------------------------
  // UI
  // -----------------------------
  return (
    <div style={{ display: "flex", height: "100vh", fontFamily: "sans-serif" }}>
      {/* Sidebar */}
      <aside
        style={{
          width: "300px",
          borderRight: "1px solid #e5e7eb",
          padding: "1rem",
          overflowY: "auto",
        }}
      >
        <h2>Customers</h2>

        <button
          onClick={startAdd}
          style={{
            width: "100%",
            marginBottom: "1rem",
            padding: "0.5rem",
            cursor: "pointer",
          }}
        >
          + Add Customer
        </button>

        {showForm && (
          <form onSubmit={handleSubmit} style={{ marginBottom: "1rem" }}>
            <input
              name="name"
              placeholder="Name"
              value={formData.name}
              onChange={handleChange}
              required
              style={{ width: "100%", marginBottom: "0.5rem" }}
            />
            <input
              name="email"
              placeholder="Email"
              value={formData.email}
              onChange={handleChange}
              required
              style={{ width: "100%", marginBottom: "0.5rem" }}
            />
            <input
              name="phone"
              placeholder="Phone"
              value={formData.phone}
              onChange={handleChange}
              style={{ width: "100%", marginBottom: "0.5rem" }}
            />
            <textarea
              name="notes"
              placeholder="Notes"
              value={formData.notes}
              onChange={handleChange}
              style={{ width: "100%", marginBottom: "0.5rem" }}
            />
            <button type="submit" style={{ width: "100%" }}>
              Save
            </button>
          </form>
        )}

        {customers.length === 0 && (
          <p style={{ color: "#6b7280" }}>No customers yet</p>
        )}

        {customers.map((customer) => (
          <div
            key={customer._id}
            onClick={() => setSelectedCustomer(customer)}
            style={{
              padding: "0.5rem",
              marginBottom: "0.5rem",
              cursor: "pointer",
              borderRadius: "6px",
              background:
                selectedCustomer?._id === customer._id
                  ? "#e5f0ff"
                  : "transparent",
            }}
          >
            <strong>{customer.name}</strong>
            <div style={{ fontSize: "0.85rem", color: "#6b7280" }}>
              {customer.email}
            </div>
          </div>
        ))}
      </aside>

      {/* Main panel */}
      <main style={{ flex: 1, padding: "2rem" }}>
        {!selectedCustomer ? (
          <>
            <h1>Personal CRM</h1>
            <p>Select a customer to view details</p>
          </>
        ) : (
          <>
            <div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
              <h1 style={{ margin: 0 }}>{selectedCustomer.name}</h1>
              <button onClick={() => startEdit(selectedCustomer)}>Edit</button>
              <button
                style={{ color: "red" }}
                onClick={() => deleteCustomer(selectedCustomer._id)}
              >
                Delete
              </button>
            </div>

            <p>
              <strong>Email:</strong> {selectedCustomer.email}
            </p>
            <p>
              <strong>Phone:</strong> {selectedCustomer.phone || "—"}
            </p>
            <p>
              <strong>Notes:</strong>
            </p>
            <p>{selectedCustomer.notes || "No notes added"}</p>
          </>
        )}
      </main>
    </div>
  );
}

export default App;
