import React, { useEffect, useState } from "react";
import api from "../api";
import { useNavigate } from "react-router-dom";

function StoreOwnerDashboard() {
  const [data, setData] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const role = (localStorage.getItem("role") || "").toUpperCase().trim();
    if (role !== "STORE_OWNER") {
      alert("Access denied");
      navigate("/");
      return;
    }

    api.get("/store/dashboard")
      .then(res => setData(res.data))
      .catch(err => {
          if (err.response?.status === 404) {
              setData({ store: { name: "No Store Created Yet", address: "", avg_rating: 0 }, ratings: [] });
          } else {
              console.error("Error fetching dashboard:", err);
          }
      });
  }, [navigate]);

  if (!data) return <p style={{ padding: "20px" }}>Loading dashboard...</p>;

  return (
    <div style={{ padding: "20px" }}>
      <h2>🏪 My Store Dashboard</h2>
      <div className="card p-3 mb-4 shadow-sm">
        <h4>{data.store.name}</h4>
        <p>📍 {data.store.address}</p>
        <h5>⭐ Average Rating: {data.store.avg_rating ? Number(data.store.avg_rating).toFixed(1) : "No ratings"}</h5>
      </div>

      <h3>Users who rated your store</h3>
      {data.ratings && data.ratings.length > 0 ? (
        <table style={{ width: "100%", borderCollapse: "collapse", marginTop: "15px" }}>
          <thead>
            <tr style={{ borderBottom: "2px solid #ccc" }}>
              <th style={{ padding: "10px", textAlign: "left" }}>Name</th>
              <th style={{ padding: "10px", textAlign: "left" }}>Email</th>
              <th style={{ padding: "10px", textAlign: "left" }}>Rating</th>
            </tr>
          </thead>
          <tbody>
            {data.ratings.map(r => (
              <tr key={r.id} style={{ borderBottom: "1px solid #ddd" }}>
                <td style={{ padding: "10px" }}>{r.name}</td>
                <td style={{ padding: "10px" }}>{r.email}</td>
                <td style={{ padding: "10px" }}>{r.rating} ⭐</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p>No ratings yet.</p>
      )}
    </div>
  );
}

export default StoreOwnerDashboard;
