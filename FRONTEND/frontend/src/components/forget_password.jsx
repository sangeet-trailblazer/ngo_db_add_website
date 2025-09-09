import axios from 'axios'; //axios for HTTP
import React, { useState } from 'react'; // state variables
import './forget_password.css'; //designing file

function ForgetPassword() {//React 
  const [step, setStep] = useState(1);//send OTP
  const [username, setUsername] = useState('');//input hOlding of username
  const [phone, setPhone] = useState('');//input holding of phone number
  const [otp, setOTP] = useState('');//storing OTP entered
  const [formData, setFormData] = useState({//password storing
    new_password: '',
    confirm_password: '',
  });
  const [error, setError] = useState('');//storing error message
  const [message, setMessage] = useState('');//success message

  const endpoint = 'http://localhost:8000/api/password/forget/';//forget_password API

  const handleSendOTP = async (e) => {//stopping from submit
    e.preventDefault();
    setError('');//error clearing
    setMessage('');//success message clearing

    try {
      const response = await axios.post(endpoint, {//POST to server
        step: "send_otp",
        username,
        phone,
      });
      setMessage(response.data.message);//display the message
      setStep(2);//verification start
    } catch (err) {// error message
      setError(err.response?.data?.error || 'Failed to send OTP');
    }
  };

  const handleVerifyOTP = async (e) => {// preventing default submit
    e.preventDefault();
    setError('');//error clearing
    setMessage('');//message clearing

    try {
      const response = await axios.post(endpoint, {//post
        step: "verify_otp",
        username,
        otp,//user entered
      });
      setMessage(response.data.message);
      setStep(3);// move up to reset
    } catch (err) {// error 
      setError(err.response?.data?.error || 'OTP verification failed');
    }
  };

  const handleResetPassword = async (e) => {//default behaviour prevention
    e.preventDefault();
    setError('');//clearing error
    setMessage('');//clearing message
//new == confirm?
    if (formData.new_password !== formData.confirm_password) {
      setError("Passwords do not match");
      return;
    }

    try {/*reset password */
      const response = await axios.post(endpoint, {
        step: "reset_password",
        username,
        new_password: formData.new_password,
        confirm_password: formData.confirm_password,
      });
      /*Sending with the credentials */
      setMessage(response.data.message);
      setStep(1);
      setUsername('');
      setPhone('');
      setOTP('');
      setFormData({ new_password: '', confirm_password: '' });
    } catch (err) {
      setError(err.response?.data?.error || 'Password reset failed');
    }
  };

  return (
    <div className="center-wrapper">
      <div className="login-container">
        <h2>Forgot Password</h2>
  
        {error && <p className="error">{error}</p>}
        {message && <p className="success">{message}</p>}
  
        {step === 1 && (
          <form className="login-form" onSubmit={handleSendOTP}>
            <label>Username</label>
            <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} required />
  
            <label>Phone Number</label>
            <input type="text" value={phone} onChange={(e) => setPhone(e.target.value)} required />
  
            <button type="submit">Send OTP</button>
          </form>
        )}
  
        {step === 2 && (
          <form className="login-form" onSubmit={handleVerifyOTP}>
            <label>OTP</label>
            <input type="text" value={otp} onChange={(e) => setOTP(e.target.value)} required />
            <button type="submit">Verify OTP</button>
          </form>
        )}
  
        {step === 3 && (
          <form className="login-form" onSubmit={handleResetPassword}>
            <label>New Password</label>
            <input
              type="password"
              value={formData.new_password}
              onChange={(e) => setFormData({ ...formData, new_password: e.target.value })}
              required
            />
  
            <label>Confirm Password</label>
            <input
              type="password"
              value={formData.confirm_password}
              onChange={(e) => setFormData({ ...formData, confirm_password: e.target.value })}
              required
            />
  
            <button type="submit">Reset Password</button>
          </form>
        )}
      </div>
    </div>
  );
  
}

export default ForgetPassword;
