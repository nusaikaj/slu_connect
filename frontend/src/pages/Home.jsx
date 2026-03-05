import React from "react";
import { useNavigate } from "react-router-dom";

export default function Home() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  return (
    <div className="page">
      <section className="hero">
        <div className="hero-card">
          <div className="pill">Sri Lanka • Students & Lecturers</div>

          <h1 className="hero-title">
            SLU <span className="grad">Connect</span>
          </h1>

          <p className="hero-sub">
            A modern platform to connect, clear doubts, chat in real-time, and build academic networks.
          </p>

          <div className="hero-actions">
            {!token ? (
              <>
                <button className="btn btn-primary" onClick={() => navigate("/register")}>
                  Create Account
                </button>
                <button className="btn btn-ghost" onClick={() => navigate("/login")}>
                  Login
                </button>
              </>
            ) : (
              <button className="btn btn-primary" onClick={() => navigate("/dashboard")}>
                Go to Dashboard
              </button>
            )}
          </div>

          <div className="stats">
            <div className="stat">
              <div className="stat-num">⚡</div>
              <div className="stat-text">Real-time Chat</div>
            </div>
            <div className="stat">
              <div className="stat-num">🔎</div>
              <div className="stat-text">Search Users</div>
            </div>
            <div className="stat">
              <div className="stat-num">✅</div>
              <div className="stat-text">Q&A Doubt Clearing</div>
            </div>
          </div>
        </div>

        <div className="feature-grid">
          <div className="card">
            <h3>🎓 Unique Student/Lecturer ID</h3>
            <p>Every user gets a unique ID automatically. Easy searching & verification.</p>
          </div>
          <div className="card">
            <h3>🤝 Connections</h3>
            <p>Send requests, accept, and build your academic network.</p>
          </div>
          <div className="card">
            <h3>💬 Chat + Typing</h3>
            <p>Typing indicator, delivery/read events, and conversation rooms.</p>
          </div>
          <div className="card">
            <h3>🔔 Notifications</h3>
            <p>Get notified about requests, messages and activity.</p>
          </div>
        </div>
      </section>
    </div>
  );
}