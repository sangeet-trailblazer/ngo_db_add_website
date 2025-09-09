import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AdminRegister from "./RegisterAdmin";
import AddData from "./adddata";
import ChangePassword from "./change_password";
import img from "./image.png";
import "./landing_page.css";
import logo from "./logo.jpg.webp";
function LandingPage() {
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const fullname = localStorage.getItem("fullname");
  const role = localStorage.getItem("role");

  const [showRegister, setShowRegister] = useState(false);
  const [showAddData, setShowAddData] = useState(false);
  const [showChangePassword, setShowChangePassword] = useState(false); // <-- Add this

  const handleLogout = () => {
    localStorage.clear();
    navigate("/");
  };

  const handleOpenRegister = () => setShowRegister(true);
  const handleCloseRegister = () => setShowRegister(false);

  const handleOpenAddData = () => setShowAddData(true);
  const handleCloseAddData = () => setShowAddData(false);

  useEffect(() => {
    if (showRegister || showAddData || showChangePassword) { // add showChangePassword here
      document.body.classList.add("modal-open");
    } else {
      document.body.classList.remove("modal-open");
    }
  }, [showRegister, showAddData, showChangePassword]);

  useEffect(() => {
    const storedFullname = localStorage.getItem("fullname");
    const storedRole = localStorage.getItem("role");
    if (!storedFullname || !storedRole) {
      navigate("/");
    } else {
      setLoading(false);
    }
  }, [navigate]);
  if (loading) {
    return null;
  }
  /*useEffect(() => {
    if (!fullname || !role) {
      navigate("/");
    }
  }, [fullname, role]);*/

  return (
    <div className="dashboard">
      {/* Header */}
      <header className="dashboard-header">
        <div className="logo-section">
          <img src={logo} alt="NGO Logo" className="ngo-logo" />
          <span className="ngo-name">N.G.O website</span>
        </div>
        <div className="header-right">
          <div className="welcome">
            Welcome, <strong>{fullname}</strong>
          </div>
          <div className="header-buttons">
            <button
              className="dashboard-btn"
              onClick={() => setShowChangePassword(true)} // already here
            >
              Change Password
            </button>
            <button onClick={handleLogout}>Logout</button>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="dashboard-main">
        <h2>Dashboard</h2>
        <div className="button-group">
          {/*this is to be linked*/ }
          {role === "admin" && (
            <button className="dashboard-btn" onClick={handleOpenRegister}>
              <img src={img} alt="Register Icon" className="btn-icon" />
              Register User
            </button>
          )}
          {role === "clerk" && (
            <button className="dashboard-btn" onClick={handleOpenAddData}>
              <img src={img} alt="Add Data Icon" className="btn-icon" />
              Add Data
            </button>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="dashboard-footer">
        {new Date().getFullYear()} NGO website designed by SHAPE IT
      </footer>

      {/* Modal Overlays */}
      {showRegister && (
        <div className="overlay">
          <AdminRegister onClose={handleCloseRegister} />
        </div>
      )}
      {showAddData && (
        <div className="overlay">
          <AddData onClose={handleCloseAddData} />
        </div>
      )}
      {/* Add this block for ChangePassword modal */}
      {showChangePassword && (
        <div className="overlay">
          <ChangePassword onClose={() => setShowChangePassword(false)} />
        </div>
      )}
    </div>
  );
}


export default LandingPage;
