import axios from 'axios';
import React, { useState } from 'react';
import './change_password.css';

  function ChangePassword({ onClose }) {
    const [formData, setFormData] = useState({
      old_password: '',
      new_password: '',
      confirm_password: '',
    });

    const [error, setError] = useState('');
    const [successMessage, setSuccessMessage] = useState('');

    const handleChange = (e) => {
      setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
      setError('');
      setSuccessMessage('');
    };

    const handleSubmit = async (e) => {
      e.preventDefault();
      const accessToken = localStorage.getItem('access_token');

      try {
        const res = await axios.post(
          'http://127.0.0.1:8000/api/accounts/password/change/',
          formData,
          {
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
          }
        );
        setSuccessMessage(res.data.message || 'Password changed successfully!');
        setFormData({ old_password: '', new_password: '', confirm_password: '' });
      } catch (err) {
        setError(err.response?.data?.error || 'Something went wrong');
      }
    };

    // Close modal if clicked outside the card
    const handleOverlayClick = (e) => {
      if (e.target.classList.contains('overlay')) {
        onClose();
      }
    };

    return (
      <div className="overlay" onClick={handleOverlayClick}>
        <div className="modal-card">
          <button className="close-btn" onClick={onClose} aria-label="Close modal">
            &times;
          </button>
          <h2 className="modal-title">Change Password</h2>
          <form onSubmit={handleSubmit} className="modal-form">
            <label>
              Old Password
              <input
                type="password"
                name="old_password"
                value={formData.old_password}
                onChange={handleChange}
                placeholder="Enter old password"
                required
              />
            </label>

            <label>
              New Password
              <input
                type="password"
                name="new_password"
                value={formData.new_password}
                onChange={handleChange}
                placeholder="Enter new password"
                required
              />
            </label>

            <label>
              Confirm Password
              <input
                type="password"
                name="confirm_password"
                value={formData.confirm_password}
                onChange={handleChange}
                placeholder="Confirm new password"
                required
              />
            </label>

            {error && <p className="error-text">{error}</p>}
            {successMessage && <p className="success-text">{successMessage}</p>}

            <button type="submit" className="submit-btn">
              Change Password
            </button>
          </form>
        </div>
      </div>
    );
  }

  export default ChangePassword;

