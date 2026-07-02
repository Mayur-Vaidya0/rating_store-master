import React, { useEffect, useState } from "react";
import AdminSidebar from "../components/AdminSidebar";
import api from "../api";
import { useNavigate } from "react-router-dom";

function ManageUsers() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'ascending' });
  const navigate = useNavigate();

  useEffect(() => {
    // ❗ Allow only admin
    const role = (localStorage.getItem("role") || "").toUpperCase().trim();
    if (role !== "ADMIN") {
      alert("Access denied");
      navigate("/login");
      return;
    }

    // 📡 Fetch users
    api
      .get("/admin/users")
      .then((res) => setUsers(res.data))
      .catch((err) => console.error("Error fetching users:", err))
      .finally(() => setLoading(false));
  }, [navigate]);

  // 🔴 Delete user (optional for admin)
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;

    try {
      await api.delete(`/user/delete/${id}`); // Ensure this route exists
      alert("User deleted successfully");
      setUsers((prev) => prev.filter((u) => u.id !== id));
    } catch (err) {
      console.error("Error deleting user:", err.response?.data);
      alert(err.response?.data?.error || "Failed to delete user");
    }
  };

  const handleSort = (key) => {
    let direction = 'ascending';
    if (sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }
    setSortConfig({ key, direction });
  };

  const sortedUsers = React.useMemo(() => {
    let sortableUsers = [...users];
    if (sortConfig.key !== null) {
      sortableUsers.sort((a, b) => {
        const aVal = a[sortConfig.key] ? a[sortConfig.key].toString().toLowerCase() : '';
        const bVal = b[sortConfig.key] ? b[sortConfig.key].toString().toLowerCase() : '';
        if (aVal < bVal) return sortConfig.direction === 'ascending' ? -1 : 1;
        if (aVal > bVal) return sortConfig.direction === 'ascending' ? 1 : -1;
        return 0;
      });
    }
    return sortableUsers;
  }, [users, sortConfig]);

  if (loading) return <p style={{ padding: "20px" }}>Loading users...</p>;

  return (
    <div style={{ display: "flex" }}>
      <AdminSidebar />
      <div style={{ margin: "20px", width: "100%" }}>
        <h3>👥 Manage Users</h3>

        {/* 🔍 Simple Search Input */}
        <input
          type="text"
          placeholder="Search by name/email/role..."
          style={searchStyle}
          onChange={(e) => setSearch(e.target.value.toLowerCase())}
        />

        {/* 🧾 User Table */}
        <table style={tableStyle}>
          <thead>
            <tr>
              <th onClick={() => handleSort("name")} style={{cursor: 'pointer'}}>Name {sortConfig.key === "name" ? (sortConfig.direction === 'ascending' ? '↑' : '↓') : ''}</th>
              <th onClick={() => handleSort("email")} style={{cursor: 'pointer'}}>Email {sortConfig.key === "email" ? (sortConfig.direction === 'ascending' ? '↑' : '↓') : ''}</th>
              <th onClick={() => handleSort("address")} style={{cursor: 'pointer'}}>Address {sortConfig.key === "address" ? (sortConfig.direction === 'ascending' ? '↑' : '↓') : ''}</th>
              <th onClick={() => handleSort("role")} style={{cursor: 'pointer'}}>Role {sortConfig.key === "role" ? (sortConfig.direction === 'ascending' ? '↑' : '↓') : ''}</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {sortedUsers
              .filter(
                (u) =>
                  u.name.toLowerCase().includes(search) ||
                  u.email.toLowerCase().includes(search) ||
                  u.role.toLowerCase().includes(search) ||
                  (u.address && u.address.toLowerCase().includes(search))
              )
              .map((user) => (
                <tr key={user.id}>
                  <td>{user.name}</td>
                  <td>{user.email}</td>
                  <td>{user.address || "N/A"}</td>
                  <td>{user.role}</td>
                  <td>
                    <button
                      style={deleteBtnStyle}
                      onClick={() => handleDelete(user.id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// 🎨 Styles
const searchStyle = {
  padding: "8px",
  width: "100%",
  margin: "10px 0",
  borderRadius: "5px",
  border: "1px solid gray",
};

const tableStyle = {
  width: "100%",
  borderCollapse: "collapse",
  marginTop: "15px",
};

const deleteBtnStyle = {
  backgroundColor: "#dc3545",
  color: "white",
  padding: "5px 10px",
  borderRadius: "5px",
  border: "none",
  cursor: "pointer",
};

export default ManageUsers;
