import axios from 'axios';
import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from "react-router-dom";
import './login.css';

function Login() {
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Redirect if already logged in
  useEffect(() => {
    const token = localStorage.getItem('access_token');
    if (token) {
      navigate('/landing', { replace: true });
    }
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!username || !password) {
      setError('Please enter both username and password');
      return;
    }

    try {
      const response = await axios.post('http://127.0.0.1:8000/api/login/', {
        username,
        password,
      });

      console.log('Login Response:', response.data);

      if (response.data.access) {
        localStorage.setItem('access_token', response.data.access);
        localStorage.setItem('refresh_token', response.data.refresh);
        localStorage.setItem('fullname', response.data.fullname);
        localStorage.setItem('role', response.data.role);

        setSuccessMessage('Login successful!');
        setError('');

        // Prevent going back to login after successful login
        setTimeout(() => {
          navigate('/landing', { replace: true });
        }, 1);
      } else {
        setError('Invalid credentials');
        setSuccessMessage('');
      }
    } catch (err) {
      setError('Server error or invalid credentials');
      setSuccessMessage('');
      console.error('Login error:', err);
    }
  };

  return (
    <div className="center-wrapper">
      <div className="login-container">
        <h2>Login</h2>
        <form onSubmit={handleSubmit} className="login-form">
          <label>Username</label>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Enter username"
          />

          <label>Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter password"
          />

          <Link to="/forgot-password" className="forgot-link">Forgot Password?</Link>
          <Link to="/register" className="NewUser">New User?</Link>



          {error && <p className="error">{error}</p>}
          {successMessage && <p className="success">{successMessage}</p>}

          <button type="submit">Login</button>
        </form>
      </div>
    </div>
  );
}


export default Login;

