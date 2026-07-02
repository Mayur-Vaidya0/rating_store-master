import React, { useState } from "react";
import api from "../api";

function ChangePassword() {
  const [newPassword, setNewPassword] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post("/auth/update-password", { newPassword });
      setMessage("✅ " + res.data.message);
      setNewPassword("");
    } catch (err) {
      setMessage("❌ " + (err.response?.data?.error || "Error updating password"));
    }
  };

  return (
    <div style={{ padding: "20px", maxWidth: "400px", margin: "0 auto" }}>
      <h3>Change Password</h3>
      <form onSubmit={handleSubmit} className="card p-3 shadow-sm mt-3">
        <input 
          type="password" 
          placeholder="New Password" 
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          className="form-control mb-3"
          required
        />
        <button type="submit" className="btn btn-primary w-100">Update Password</button>
      </form>
      {message && <p className="mt-3 text-center">{message}</p>}
    </div>
  );
}

export default ChangePassword;
