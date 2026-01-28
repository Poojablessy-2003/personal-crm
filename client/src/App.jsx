import { useEffect, useState } from "react";
import axios from "axios";

function App() {
  const [customers, setCustomers] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    notes: "",
  });

  // -----------------------------
  // Fetch customers
  // -----------------------------
  const fetchCustomers = async () => {
    const res = await axios.get("http://localhost:5000/api/customers");
    setCustomers(res.data);
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  // -----------------------------
  // Search filter
  // -----------------------------
  const filteredCustomers = customers.filter((c) => {
    const q = searchTerm.toLowerCase();
    return (
      (c.name || "").toLowerCase().includes(q) ||
      (c.email || "").toLowerCase().includes(q) ||
      (c.phone || "").toLowerCase().includes(q) ||
      (c.notes || "").toLowerCase().includes(q)
    );
  });

  // -----------------------------
  // CRUD handlers
  // -----------------------------
  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const startAdd = () => {
    setSelectedCustomer(null);
    setFormData({ name: "", email: "", phone: "", notes: "" });
    setShowForm(true);
  };

  const startEdit = () => {
    setFormData({
      name: selectedCustomer.name,
      email: selectedCustomer.email,
      phone: selectedCustomer.phone || "",
      notes: selectedCustomer.notes || "",
    });
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (selectedCustomer) {
      await axios.put(
        `http://localhost:5000/api/customers/${selectedCustomer._id}`,
        formData
      );
    } else {
      await axios.post("http://localhost:5000/api/customers", formData);
    }

    setShowForm(false);
    setSelectedCustomer(null);
    fetchCustomers();
  };

  const deleteCustomer = async () => {
    if (!window.confirm("Delete this customer?")) return;
    await axios.delete(
      `http://localhost:5000/api/customers/${selectedCustomer._id}`
    );
    setSelectedCustomer(null);
    fetchCustomers();
  };

  // -----------------------------
  // Interaction logging
  // -----------------------------
  const logInteraction = async (type) => {
    const confirmed = window.confirm(
      `Did you ${type === "email" ? "send the email" : "make the call"}?`
    );
    if (!confirmed) return;

    const res = await axios.post(
      `http://localhost:5000/api/customers/${selectedCustomer._id}/interactions`,
      { type }
    );

    setSelectedCustomer(res.data);
    fetchCustomers();
  };

  // -----------------------------
  // UI
  // -----------------------------
  return (
    <div style={{ height: "100vh", display: "flex", flexDirection: "column" }}>
      {/* Header */}
      <header
        style={{
          background: "#8b1c1c",
          color: "white",
          padding: "1rem 2rem",
          fontWeight: "bold",
        }}
      >
        Freelance CRM
      </header>

      <div style={{ flex: 1, display: "flex", overflow: "hidden" }}>
        {/* Sidebar */}
        <aside
          style={{
            width: "300px",
            borderRight: "1px solid #e5e7eb",
            padding: "1rem",
            overflowY: "auto",
          }}
        >
          <input
            placeholder="Search customers..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ width: "100%", marginBottom: "0.75rem" }}
          />

          <button
            onClick={startAdd}
            style={{ width: "100%", marginBottom: "1rem" }}
          >
            + Add Customer
          </button>

          {filteredCustomers.map((c) => (
            <div
              key={c._id}
              onClick={() => {
                setSelectedCustomer(c);
                setShowForm(false); // ✅ IMPORTANT FIX
              }}
              style={{
                padding: "0.5rem",
                cursor: "pointer",
                borderRadius: "6px",
                background:
                  selectedCustomer?._id === c._id ? "#f3f4f6" : "transparent",
              }}
            >
              <strong>{c.name}</strong>
              <div style={{ fontSize: "0.85rem", color: "#6b7280" }}>
                {c.email}
              </div>
            </div>
          ))}
        </aside>

        {/* Main */}
        <main style={{ flex: 1, padding: "2rem", overflowY: "auto" }}>
          {!selectedCustomer && !showForm && (
            <div
              style={{
                height: "100%",
                border: "2px dashed #e5e7eb",
                borderRadius: "12px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#9ca3af",
              }}
            >
              Select a customer or add a new one
            </div>
          )}

          {showForm && (
            <form onSubmit={handleSubmit} style={{ maxWidth: "400px" }}>
              <h2>{selectedCustomer ? "Edit Customer" : "Add Customer"}</h2>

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

              <button type="submit">Save</button>
            </form>
          )}

          {selectedCustomer && !showForm && (
            <>
              <h1>{selectedCustomer.name}</h1>
              <p><strong>Email:</strong> {selectedCustomer.email}</p>
              <p><strong>Phone:</strong> {selectedCustomer.phone || "—"}</p>
              <p><strong>Notes:</strong> {selectedCustomer.notes || "—"}</p>

              <div style={{ margin: "1rem 0", display: "flex", gap: "0.5rem" }}>
                <a href={`mailto:${selectedCustomer.email}`}>
                  <button onClick={() => logInteraction("email")}>Email</button>
                </a>

                {selectedCustomer.phone && (
                  <a href={`tel:${selectedCustomer.phone}`}>
                    <button onClick={() => logInteraction("call")}>Call</button>
                  </a>
                )}

                <button onClick={startEdit}>Edit</button>
                <button style={{ color: "red" }} onClick={deleteCustomer}>
                  Delete
                </button>
              </div>

              <hr />

              <h3>Interaction History</h3>
              {selectedCustomer.interactions?.length === 0 && (
                <p>No interactions yet</p>
              )}

              {selectedCustomer.interactions?.map((i, idx) => (
                <div key={idx}>
                  <strong>{i.type.toUpperCase()}</strong> –{" "}
                  {new Date(i.createdAt).toLocaleString()}
                </div>
              ))}
            </>
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
