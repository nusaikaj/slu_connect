import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

export default function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setMsg("");
    setLoading(true);

    try {
      const res = await api.post("/auth/login", { email, password });
      localStorage.setItem("token", res.data.token);
      navigate("/dashboard");
    } catch (err) {
      setMsg(err?.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <div className="auth-wrap">
        <div className="auth-card">
          <h2>Welcome back</h2>
          <p className="muted">Login to continue.</p>

          <form onSubmit={submit} className="form">
            <div className="row">
              <label>Email</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>

            <div className="row">
              <label>Password</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </div>

            {msg && <div className="alert">{msg}</div>}

            <button className="btn btn-primary w100" disabled={loading}>
              {loading ? "Logging in..." : "Login"}
            </button>

            <button type="button" className="btn btn-ghost w100" onClick={() => navigate("/register")}>
              Create new account
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}