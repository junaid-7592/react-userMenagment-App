import React, { useState, useEffect } from "react";
import api from "../utils/api";
import { useDispatch } from "react-redux";
import { setCredentials } from "../features/authSlice";
import { useNavigate, Link } from "react-router-dom";
import './Login.css'
import { showSuccess, showError } from "../utils/toast";


function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const dispatch = useDispatch();
  const navigate = useNavigate();

  useEffect(() => {
    const reason = localStorage.getItem("logoutReason");
    if (reason) {
      showError(reason);
      localStorage.removeItem("logoutReason"); // Clear after showing
    }
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      const res = await api.post("/api/auth/login", { email, password });

    dispatch(setCredentials(res.data));
    console.log(res.data);
    
    showSuccess("Login successful");

    if (res.data.user?.role === "admin") {
      navigate("/admin");
    } else {
      navigate("/home");
    }
      
    } catch (error) {
      const message=error.response?.data.message||'Login faild'
      showError(message)
    }
  };

  return (
    <div className="login-container">
    <div className="login-card">
      <h2>Login</h2>
      <form onSubmit={handleLogin}>
        <input
          placeholder="Email"
          onChange={(e) => setEmail(e.target.value)}
        />
        <input
          type="password"
          placeholder="Password"
          onChange={(e) => setPassword(e.target.value)}
        />
        <button type="submit">Login</button>
      </form>
      <p>
  Don't have an account? <Link to="/register">Register</Link>
</p>
</div>
    </div>
  );
}

export default Login;