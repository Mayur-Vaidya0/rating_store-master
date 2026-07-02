import React, { useEffect, useState } from "react";
import api from "../api";
import { Link, useNavigate } from "react-router-dom";

function StoreList() {
  const [stores, setStores] = useState([]);
  const [userRatings, setUserRatings] = useState({});
  const [search, setSearch] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    // Fetch stores
    api.get("/store/all")
      .then((res) => setStores(res.data))
      .catch((err) => console.error("Error fetching stores:", err));

    // Fetch user's ratings if logged in as USER
    const role = (localStorage.getItem("role") || "").toUpperCase().trim();
    if (role === "USER") {
      api.get("/store/my-ratings")
        .then((res) => {
          const ratingsMap = {};
          res.data.forEach(r => {
            ratingsMap[r.store_id] = r.rating;
          });
          setUserRatings(ratingsMap);
        })
        .catch((err) => console.error("Error fetching user ratings:", err));
    }
  }, []);

  const handleRate = (id) => {
    const token = localStorage.getItem("token");
    const role = (localStorage.getItem("role") || "").toUpperCase().trim();
    if (!token) {
      alert("Please login to rate a store.");
      return navigate("/login");
    }
    if (role !== "USER") {
      alert("Only normal users can rate stores.");
      return;
    }
    navigate(`/rate/${id}`);
  };

  return (
    <div className="container mt-5">
      <h2 className="text-center mb-4">Available Stores</h2>

      <input
        type="text"
        placeholder="Search stores by name or address..."
        className="form-control mb-4"
        onChange={(e) => setSearch(e.target.value.toLowerCase())}
      />

      <div className="row d-flex justify-content-center">
        {stores
          .filter(
            (store) =>
              store.name.toLowerCase().includes(search) ||
              store.address.toLowerCase().includes(search)
          )
          .map((store) => (
            <div key={store.id} className="col-md-4 col-sm-6 mb-4">
              <div className="card shadow-sm border-0" style={{ padding: "15px" }}>
                <h5>{store.name}</h5>
                <p>
                  📍 {store.address} <br />
                  ⭐ Avg Rating:{" "}
                  {store.avg_rating
                    ? Number(store.avg_rating).toFixed(1)
                    : "No ratings"}
                  <br />
                  {userRatings[store.id] ? (
                    <strong className="text-success">Your Rating: {userRatings[store.id]} ⭐</strong>
                  ) : null}
                </p>

                <button
                  className="btn btn-primary w-100"
                  onClick={() => handleRate(store.id)}
                >
                  {userRatings[store.id] ? "Modify Rating" : "Rate Store"}
                </button>
              </div>
            </div>
          ))}

        {stores.length === 0 && (
          <p className="text-center">No stores available.</p>
        )}
      </div>
    </div>
  );
}

export default StoreList;
