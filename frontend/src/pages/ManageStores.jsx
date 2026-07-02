import React, { useEffect, useState } from "react";
import AdminSidebar from "../components/AdminSidebar";
import api from "../api";
import { useNavigate } from "react-router-dom";

function ManageStores() {
  const [stores, setStores] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'ascending' });
  const [newStoreName, setNewStoreName] = useState("");
  const [newStoreAddress, setNewStoreAddress] = useState("");
  const navigate = useNavigate();

  const handleAddStore = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post("/store/create", { name: newStoreName, location: newStoreAddress });
      setStores([...stores, res.data.store]);
      setNewStoreName("");
      setNewStoreAddress("");
      alert("Store added successfully");
    } catch (err) {
      alert(err.response?.data?.error || "Error adding store");
    }
  };

  useEffect(() => {
    
    const role = (localStorage.getItem("role") || "").toUpperCase().trim();
    if (role !== "ADMIN") {
      alert("Access denied");
      navigate("/login");
      return;
    }

   
    api
      .get("/admin/stores")
      .then((res) => setStores(res.data))
      .catch((err) => console.error("Error fetching stores:", err))
      .finally(() => setLoading(false));
  }, [navigate]);

  
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this store?")) return;

    try {
      await api.delete(`/store/delete/${id}`); // 👈 Ensure backend route exists
      alert("Store deleted successfully");
      setStores(stores.filter((store) => store.id !== id));
    } catch (err) {
      console.error("Error deleting store:", err.response?.data);
      alert(err.response?.data?.error || "Failed to delete store");
    }
  };

  const handleSort = (key) => {
    let direction = 'ascending';
    if (sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }
    setSortConfig({ key, direction });
  };

  const sortedStores = React.useMemo(() => {
    let sortableStores = [...stores];
    if (sortConfig.key !== null) {
      sortableStores.sort((a, b) => {
        const aVal = a[sortConfig.key] ? a[sortConfig.key].toString().toLowerCase() : '';
        const bVal = b[sortConfig.key] ? b[sortConfig.key].toString().toLowerCase() : '';
        if (aVal < bVal) return sortConfig.direction === 'ascending' ? -1 : 1;
        if (aVal > bVal) return sortConfig.direction === 'ascending' ? 1 : -1;
        return 0;
      });
    }
    return sortableStores;
  }, [stores, sortConfig]);

  if (loading) return <p style={{ padding: "20px" }}>Loading stores...</p>;

  return (
    <div style={{ display: "flex" }}>
      <AdminSidebar />
      <div style={{ margin: "20px", width: "100%" }}>
        <h3>🏪 Manage Stores</h3>

        <form onSubmit={handleAddStore} className="d-flex mb-3 gap-2 align-items-center">
            <input type="text" placeholder="New Store Name" className="form-control" value={newStoreName} onChange={e => setNewStoreName(e.target.value)} required />
            <input type="text" placeholder="Store Address" className="form-control" value={newStoreAddress} onChange={e => setNewStoreAddress(e.target.value)} required />
            <button type="submit" className="btn btn-success" style={{ whiteSpace: 'nowrap' }}>Add Store</button>
        </form>

        {}
        <input
          type="text"
          placeholder="Search store..."
          style={searchStyle}
          onChange={(e) => setSearch(e.target.value.toLowerCase())}
        />

        {}
        <table style={tableStyle}>
          <thead>
            <tr>
              <th onClick={() => handleSort("name")} style={{cursor: 'pointer'}}>Store Name {sortConfig.key === "name" ? (sortConfig.direction === 'ascending' ? '↑' : '↓') : ''}</th>
              <th onClick={() => handleSort("owner_email")} style={{cursor: 'pointer'}}>Owner Email {sortConfig.key === "owner_email" ? (sortConfig.direction === 'ascending' ? '↑' : '↓') : ''}</th>
              <th onClick={() => handleSort("address")} style={{cursor: 'pointer'}}>Address {sortConfig.key === "address" ? (sortConfig.direction === 'ascending' ? '↑' : '↓') : ''}</th>
              <th onClick={() => handleSort("avg_rating")} style={{cursor: 'pointer'}}>Rating {sortConfig.key === "avg_rating" ? (sortConfig.direction === 'ascending' ? '↑' : '↓') : ''}</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {sortedStores
              .filter(
                (store) =>
                  store.name.toLowerCase().includes(search) ||
                  (store.owner_email &&
                    store.owner_email.toLowerCase().includes(search)) ||
                  store.address.toLowerCase().includes(search)
              )
              .map((store) => (
                <tr key={store.id}>
                  <td>{store.name}</td>
                  <td>{store.owner_email || "N/A"}</td>
                  <td>{store.address}</td>
                  <td>{store.avg_rating || "N/A"}</td>
                  <td>
                    <button
                      style={deleteBtnStyle}
                      onClick={() => handleDelete(store.id)}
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
  marginTop: "20px",
  border: "1px solid #ddd",
};

const deleteBtnStyle = {
  backgroundColor: "#dc3545",
  color: "white",
  border: "none",
  padding: "5px 10px",
  borderRadius: "5px",
  cursor: "pointer",
};

export default ManageStores;
