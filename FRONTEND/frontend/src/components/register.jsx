import axios from 'axios';
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom'; // navigation hook
import './register.css';

function RegisterUser() {
  const [step, setStep] = useState(1);
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    username: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const navigate = useNavigate();
  const endpoint = 'http://127.0.0.1:8000/api/register/';

  const handleClose = () => {
    navigate('/'); // go back to login page
  };

  const handleSendOTP = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    if (!phone.trim()) return setError('Phone number is required');
    try {
      const res = await axios.post(endpoint, { step: 'send_otp', phone: phone.trim() });
      setMessage(res.data.message || 'OTP sent successfully');
      setStep(2);
    } catch (err) {
      setError(err?.response?.data?.error || 'Failed to send OTP');
    }
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    if (!otp.trim()) return setError('OTP is required');
    try {
      const res = await axios.post(endpoint, { step: 'verify_otp', phone: phone.trim(), otp: otp.trim() });
      setMessage(res.data.message || 'OTP verified');
      setStep(3);
    } catch (err) {
      setError(err?.response?.data?.error || 'OTP verification failed');
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    const { first_name, last_name, username, password } = formData;
    if (!first_name || !last_name || !username || !password) {
      return setError('All fields are required');
    }
    try {
      const res = await axios.post(endpoint, { step: 'register', phone: phone.trim(), ...formData });
      setMessage(res.data.message || 'Registration successful');
      setTimeout(() => navigate("/"), 1500);
      setStep(1);
      setPhone('');
      setOtp('');
      setFormData({ first_name: '', last_name: '', username: '', password: '' });
    } catch (err) {
      setError(err?.response?.data?.error || 'Registration failed');
    }
  };

  const containerClass = step === 3 ? "register-container expanded" : "register-container";

  return (
    <div className="center-wrapper">
      <div className={containerClass}>
        {/* Close button */}
        <button
          className="close-btn"
          onClick={handleClose}
          aria-label="Close registration form"
          type="button"
        >
          &times;
        </button>

        {(step === 1 || step === 2) && (
          <>
            <h2>Register Yourself</h2>
            {/* Use h3 for consistent size */}
            <h3>Enter 10 digit Number</h3>
            <h3>Registered Number only</h3>
            <h3>Check number before clicking Send</h3>
          </>
        )}

        {error && <p className="error">{error}</p>}
        {message && <p className="success">{message}</p>}

        {step === 1 && (
          <form className="login-form" onSubmit={handleSendOTP}>
            <label>Phone Number</label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
              placeholder="Enter Phone Number"
            />
            <button type="submit">Send OTP</button>
          </form>
        )}

        {step === 2 && (
          <form className="login-form" onSubmit={handleVerifyOTP}>
            <label>OTP</label>
            <input
              type="text"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              required
              placeholder="Enter OTP"
            />
            <button type="submit">Verify OTP</button>
          </form>
        )}

        {step === 3 && (
          <form className="login-form" onSubmit={handleRegister}>
            <label>First Name</label>
            <input
              type="text"
              value={formData.first_name}
              onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
              required
              placeholder="Enter First name"
            />
            <label>Last Name</label>
            <input
              type="text"
              value={formData.last_name}
              onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
              required
              placeholder="Enter Last Name"
            />
            <label>Username</label>
            <input
              type="text"
              value={formData.username}
              onChange={(e) => setFormData({ ...formData, username: e.target.value })}
              required
              placeholder="Enter Username"
            />
            <label>Password</label>
            <input
              type="password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              required
              placeholder="Enter Password"
            />
            <button type="submit">Register</button>
          </form>
        )}
      </div>
    </div>
  );
}

export default RegisterUser;
