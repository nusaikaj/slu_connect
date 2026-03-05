import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

export default function Register() {
  const navigate = useNavigate();

  const [role, setRole] = useState("student");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [university, setUniversity] = useState("");
  const [faculty, setFaculty] = useState("");
  const [year, setYear] = useState(1);

  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setMsg("");
    setLoading(true);

    try {
      const payload = { role, fullName, email, password, university, faculty };
      if (role === "student") payload.year = Number(year);

      await api.post("/auth/register", payload);
      setMsg("✅ Registered successfully! Please login now.");
      setTimeout(() => navigate("/login"), 700);
    } catch (err) {
      setMsg(err?.response?.data?.message || "Register failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <div className="auth-wrap">
        <div className="auth-card">
          <h2>Create your account</h2>
          <p className="muted">Join SLU Connect and start networking.</p>

          <form onSubmit={submit} className="form">
            <div className="row">
              <label>Role</label>
              <select value={role} onChange={(e) => setRole(e.target.value)}>
                <option value="student">Student</option>
                <option value="lecturer">Lecturer</option>
              </select>
            </div>

            <div className="row">
              <label>Full Name</label>
              <input value={fullName} onChange={(e) => setFullName(e.target.value)} required />
            </div>

            <div className="row">
              <label>Email</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>

            <div className="row">
              <label>Password</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </div>

            <div className="row">
              <label>University</label>
              <input value={university} onChange={(e) => setUniversity(e.target.value)} required />
            </div>

            <div className="row">
              <label>Faculty</label>
              <input value={faculty} onChange={(e) => setFaculty(e.target.value)} required />
            </div>

            {role === "student" && (
              <div className="row">
                <label>Year</label>
                <input
                  type="number"
                  min="1"
                  max="6"
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  required
                />
              </div>
            )}

            {msg && <div className="alert">{msg}</div>}

            <button className="btn btn-primary w100" disabled={loading}>
              {loading ? "Creating..." : "Create Account"}
            </button>

            <button type="button" className="btn btn-ghost w100" onClick={() => navigate("/login")}>
              I already have an account
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}