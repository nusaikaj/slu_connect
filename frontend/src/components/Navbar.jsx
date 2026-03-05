import React from "react";
import { NavLink, useNavigate } from "react-router-dom";

export default function Navbar() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const logout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <header className="nav">
      <div className="nav-left" onClick={() => navigate("/")}>
        <div className="logo-badge">SLU</div>
        <div className="logo-text">
          <div className="logo-title">SLU Connect</div>
          <div className="logo-sub">Undergrads • Lecturers • Chat</div>
        </div>
      </div>

      <nav className="nav-links">
        <NavLink to="/" className={({ isActive }) => (isActive ? "link active" : "link")}>
          Home
        </NavLink>

        {token ? (
          <>
            <NavLink to="/dashboard" className={({ isActive }) => (isActive ? "link active" : "link")}>
              Dashboard
            </NavLink>
            <NavLink to="/search" className={({ isActive }) => (isActive ? "link active" : "link")}>
              Search
            </NavLink>
            <NavLink to="/connections" className={({ isActive }) => (isActive ? "link active" : "link")}>
              Connections
            </NavLink>
            <NavLink to="/chat" className={({ isActive }) => (isActive ? "link active" : "link")}>
              Chat
            </NavLink>
            <NavLink to="/qna" className={({ isActive }) => (isActive ? "link active" : "link")}>
              Q&A
            </NavLink>
            <NavLink to="/notifications" className={({ isActive }) => (isActive ? "link active" : "link")}>
              Notifications
            </NavLink>

            <button className="btn btn-dark" onClick={logout}>
              Logout
            </button>
          </>
        ) : (
          <>
            <NavLink to="/register" className={({ isActive }) => (isActive ? "link active" : "link")}>
              Register
            </NavLink>
            <NavLink to="/login" className={({ isActive }) => (isActive ? "link active" : "link")}>
              Login
            </NavLink>
          </>
        )}
      </nav>
    </header>
  );
}