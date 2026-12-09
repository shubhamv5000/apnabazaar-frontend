import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import SellerDashboard from './pages/SellerDashboard';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Orders from './pages/Orders';
import Profile from './pages/Profile';
import AdminOrders from './pages/AdminOrders';


function App() {
  const [globalSearch, setGlobalSearch] = useState("");

  return (
    <Router>
      <div className="bg-[#090d16] min-h-screen text-slate-100 font-sans selection:bg-yellow-500 selection:text-slate-950">
        <Navbar globalSearch={globalSearch} setGlobalSearch={setGlobalSearch} />
        <Routes>
          <Route path="/" element={<Home globalSearch={globalSearch} />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/seller-dashboard" element={<SellerDashboard />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/orders" element={<Orders />} />
          <Route path="/profile" element={<Profile />} /> 
          <Route path="/admin/orders" element={<AdminOrders />} />
        
        </Routes>
      </div>
    </Router>
  );
}

export default App;
