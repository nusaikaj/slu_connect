// src/pages/SearchUsers.jsx
import React, { useEffect, useMemo, useState } from "react";
import api from "../api/axios";

export default function SearchUsers() {
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState([]);
  const [msg, setMsg] = useState("");

  const canSearch = useMemo(() => q.trim().length >= 2, [q]);

  const search = async (e) => {
    e?.preventDefault?.();
    setMsg("");

    const query = q.trim();
    if (!query) {
      setResults([]);
      setMsg("Type a name / email / unique ID");
      return;
    }

    try {
      setLoading(true);

      // ✅ Backend base: /api/users  (server.js: app.use("/api/users", userRoutes);)
      // Adjust endpoint if your user.routes.js uses different path.
      const res = await api.get(`/users/search`, { params: { q: query } });

      const data = Array.isArray(res.data) ? res.data : res.data?.users || [];
      setResults(data);
      if (data.length === 0) setMsg("No users found");
    } catch (e2) {
      setMsg(e2?.response?.data?.message || "Search failed");
    } finally {
      setLoading(false);
    }
  };

  const sendRequest = async (userId) => {
    setMsg("");
    try {
      // ✅ IMPORTANT FIX: backend expects recipientId
      await api.post(`/connections/request`, { recipientId: userId });
      setMsg("Connection request sent ✅");

      // Optional: disable this user’s button after sending
      setResults((prev) =>
        prev.map((u) => (u._id === userId ? { ...u, _requested: true } : u))
      );
    } catch (e) {
      setMsg(e?.response?.data?.message || "Request failed");
    }
  };

  // Optional: auto search while typing (debounce)
  useEffect(() => {
    if (!canSearch) return;

    const t = setTimeout(() => {
      search();
    }, 500);

    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  return (
    <div className="page">
      <div className="panel">
        <h2 style={{ marginBottom: 6 }}>🔎 Search Users</h2>
        <p className="muted" style={{ marginTop: 0 }}>
          Search by name / email / unique ID (example: <b>SLU-STU-2026-000001</b>)
        </p>

        <form onSubmit={search} style={{ display: "flex", gap: 10, marginTop: 12 }}>
          <input
            className="input"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Type a name / email / ID..."
            autoComplete="off"
          />
          <button className="btn" type="submit" disabled={loading || !q.trim()}>
            {loading ? "Searching..." : "Search"}
          </button>
        </form>

        {msg ? <div className="toast" style={{ marginTop: 12 }}>{msg}</div> : null}
      </div>

      <div className="panel" style={{ marginTop: 16 }}>
        <h3 style={{ marginTop: 0 }}>Results</h3>

        {results.length === 0 ? (
          <p className="muted">No results yet.</p>
        ) : (
          <div style={{ display: "grid", gap: 12 }}>
            {results.map((u) => (
              <div key={u._id} className="cardRow">
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700 }}>{u.fullName}</div>
                  <div className="muted">{u.email}</div>
                  <div className="muted">ID: {u.uniqueId}</div>
                </div>

                <button
                  className="btn"
                  onClick={() => sendRequest(u._id)}
                  disabled={!!u._requested}
                  title={u._requested ? "Request already sent" : "Send connection request"}
                >
                  {u._requested ? "Requested" : "Connect"}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}