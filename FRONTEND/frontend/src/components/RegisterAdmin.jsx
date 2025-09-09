import axios from "axios";
import React, { useState } from "react";
import "./Register_admin.css";

function RegisterAdmin({ onClose }) {
  const [formData, setFormData] = useState({
    phone: "",
    confirmPhone: "",
    role: "clerk", // default
  });

  const token = localStorage.getItem("access_token");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!token) {
      alert("You are not logged in. Please login first.");
      return;
    }

    if (!formData.phone.trim() || !formData.confirmPhone.trim()) {
      alert("Please enter both phone number fields.");
      return;
    }

    if (formData.phone.trim() !== formData.confirmPhone.trim()) {
      alert("Phone numbers do not match.");
      return;
    }

    if (!/^\d{10}$/.test(formData.phone.trim())) {
      alert("Phone number must be exactly 10 digits.");
      return;
    }

    try {
      const response = await axios.post(
        "http://localhost:8000/api/register-admin/",
        {
          phone: formData.phone.trim(),
          role: formData.role,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      alert(`Phone number registered successfully for role: ${formData.role}`);
      setFormData({ phone: "", confirmPhone: "", role: "clerk" });
      if (onClose) onClose();
    } catch (error) {
      console.error("Register phone error:", error);
      if (error.response && error.response.data && error.response.data.error) {
        alert(error.response.data.error);
      } else if (error.response) {
        alert(`Error: ${error.response.status} ${error.response.statusText}`);
      } else {
        alert("Failed to register phone number due to network error.");
      }
    }
  };

  return (
    <div className="overlay">
      <div className="card-container">
        <button className="close-btn" onClick={() => onClose && onClose()}>
          &times;
        </button>
        <h2 className="form-title">Register Phone Number</h2>
        <form onSubmit={handleSubmit} className="form">
          <label>
            Phone Number:
            <input
              type="text"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              required
              autoComplete="off"
              maxLength={10}
            />
          </label>
          <label>
            Confirm Phone Number:
            <input
              type="text"
              name="confirmPhone"
              value={formData.confirmPhone}
              onChange={handleChange}
              required
              autoComplete="off"
              maxLength={10}
            />
          </label>
          <label>
            Role:
            <select
              name="role"
              value={formData.role}
              onChange={handleChange}
              required
            >
              <option value="clerk">Clerk</option>
              <option value="admin">Admin</option>
            </select>
          </label>
          <button type="submit" className="submit-btn">
            Register
          </button>
        </form>
      </div>
    </div>
  );
}

export default RegisterAdmin;
