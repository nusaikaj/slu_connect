import React, { useEffect, useMemo, useState } from "react";
import api from "../api/axios";

export default function Connections() {
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState("");

  const [received, setReceived] = useState([]);
  const [sent, setSent] = useState([]);
  const [connections, setConnections] = useState([]);

  // ✅ Change only here if your backend path differs
  const ENDPOINTS = useMemo(
    () => ({
      LIST: "/connections", // expected: returns {received, sent, connections} OR array
      ACCEPT: "/connections/accept",
      REJECT: "/connections/reject",
      CANCEL: "/connections/cancel",
      REMOVE: "/connections/remove",
    }),
    []
  );

  const load = async () => {
    setMsg("");
    setLoading(true);
    try {
      const r = await api.get(ENDPOINTS.LIST);

      // Handle different response formats safely
      if (Array.isArray(r.data)) {
        // could be only connections list
        setConnections(r.data);
      } else {
        setReceived(r.data.received || []);
        setSent(r.data.sent || []);
        setConnections(r.data.connections || []);
      }
    } catch (err) {
      setMsg(
        err?.response?.data?.message ||
          "Connections endpoint not matching. Update LIST path in Connections.jsx"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line
  }, []);

  const action = async (type, userId) => {
    setMsg("");
    try {
      await api.post(ENDPOINTS[type], { userId });
      setMsg("✅ Updated!");
      load();
    } catch (err1) {
      // fallback: try /connections/:type/:id
      try {
        await api.post(`/connections/${type.toLowerCase()}/${userId}`);
        setMsg("✅ Updated!");
        load();
      } catch {
        setMsg(err1?.response?.data?.message || "Action failed. Check backend routes.");
      }
    }
  };

  return (
    <div className="page">
      <div className="card">
        <h2>🤝 Connections</h2>
        <p className="muted">Manage requests and your network.</p>

        {loading && <div className="alert">Loading...</div>}
        {msg && <div className="alert">{msg}</div>}
      </div>

      <div style={{ height: 12 }} />

      <div className="dash-grid">
        <div className="card">
          <h3>📩 Received Requests</h3>
          {received.length === 0 ? (
            <p className="muted">No received requests.</p>
          ) : (
            received.map((r) => (
              <div key={r._id || r.userId} className="card" style={{ marginTop: 10 }}>
                <b>{r.from?.fullName || r.fullName || "User"}</b>
                <div className="muted">
                  {r.from?.uniqueId || r.uniqueId || ""} {r.from?.email || r.email || ""}
                </div>

                <div className="btn-row">
                  <button className="btn btn-primary" onClick={() => action("ACCEPT", r.from?._id || r.userId)}>
                    ✅ Accept
                  </button>
                  <button className="btn btn-ghost" onClick={() => action("REJECT", r.from?._id || r.userId)}>
                    ❌ Reject
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="card">
          <h3>📤 Sent Requests</h3>
          {sent.length === 0 ? (
            <p className="muted">No sent requests.</p>
          ) : (
            sent.map((s) => (
              <div key={s._id || s.userId} className="card" style={{ marginTop: 10 }}>
                <b>{s.to?.fullName || s.fullName || "User"}</b>
                <div className="muted">
                  {s.to?.uniqueId || s.uniqueId || ""} {s.to?.email || s.email || ""}
                </div>

                <button className="btn btn-ghost" onClick={() => action("CANCEL", s.to?._id || s.userId)}>
                  🧹 Cancel
                </button>
              </div>
            ))
          )}
        </div>

        <div className="card">
          <h3>✅ Connected</h3>
          {connections.length === 0 ? (
            <p className="muted">No connections yet.</p>
          ) : (
            connections.map((c) => (
              <div key={c._id || c.userId} className="card" style={{ marginTop: 10 }}>
                <b>{c.fullName || c.user?.fullName || "User"}</b>
                <div className="muted">
                  {c.uniqueId || c.user?.uniqueId || ""} {c.email || c.user?.email || ""}
                </div>

                <button className="btn btn-ghost" onClick={() => action("REMOVE", c._id || c.userId)}>
                  🗑 Remove
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}