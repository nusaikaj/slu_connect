import React, { useEffect, useState } from "react";
import api from "../api/axios";

export default function Dashboard() {
  const [me, setMe] = useState(null);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get("/auth/me");
        setMe(res.data);
      } catch (e) {
        setErr(e?.response?.data?.message || "Failed to load profile");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return <div className="page"><div className="card">Loading dashboard...</div></div>;
  if (err) return <div className="page"><div className="card">❌ {err}</div></div>;

  return (
    <div className="page">
      <div className="dash">
        <div className="dash-head card">
          <h2>👋 Welcome, {me.fullName}</h2>
          <p className="muted">
            <b>{me.role}</b> • {me.uniqueId} • {me.university}
          </p>
        </div>

        <div className="dash-grid">
          <div className="card">
            <h3>Profile</h3>
            <p><b>Email:</b> {me.email}</p>
            <p><b>Faculty:</b> {me.faculty}</p>
            {me.role === "student" && <p><b>Year:</b> {me.year}</p>}
          </div>

          <div className="card">
            <h3>Next Steps</h3>
            <ul className="list">
              <li>✅ Search users and send connection requests</li>
              <li>✅ Start chatting with your network</li>
              <li>✅ Post questions in Q&A</li>
              <li>✅ Check notifications</li>
            </ul>
          </div>

          <div className="card">
            <h3>Quick Actions</h3>
            <div className="btn-row">
              <a className="btn btn-primary" href="/search">Search Users</a>
              <a className="btn btn-ghost" href="/chat">Open Chat</a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}