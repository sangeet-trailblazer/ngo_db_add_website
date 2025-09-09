import React from 'react';
import { Route, BrowserRouter as Router, Routes } from 'react-router-dom';
import RegisterAdmin from './components/RegisterAdmin';
import AddData from "./components/adddata";
import ForgetPassword from './components/forget_password';
import LandingPage from './components/landing_page';
import Login from './components/login';
import RegisterUser from './components/register';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/landing" element={<LandingPage />} />
        <Route path="/register" element={<RegisterUser />} />
        <Route path="/forgot-password" element={<ForgetPassword />} />
        <Route path="/adddata" element={<AddData />} />
        <Route path="/admin-register" element={<RegisterAdmin />} />
      </Routes>
    </Router>
  );
}

export default App;
