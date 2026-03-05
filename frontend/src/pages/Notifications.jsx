import React, { useEffect, useState } from "react";
import api from "../api/axios"; // ✅ Fixed: default import

export default function Notifications() {
  const [items, setItems] = useState([]);
  const [err, setErr] = useState("");

  const load = async () => {
    try {
      const res = await api.get("/notifications");
      setItems(res.data);
    } catch {
      setErr("Failed to load notifications");
    }
  };

  const markRead = async () => {
    const ids = items.filter((x) => !x.isRead).map((x) => x._id);
    if (ids.length === 0) return;
    await api.post("/notifications/read", { ids });
    load();
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="card">
      <h2>Notifications</h2>
      <button onClick={markRead}>Mark all read</button>
      {err ? <div className="err">{err}</div> : null}
      <hr />
      {items.length === 0 ? (
        <p className="small">No notifications.</p>
      ) : (
        items.map((n) => (
          <div
            key={n._id}
            className="card"
            style={{ marginTop: 10, opacity: n.isRead ? 0.7 : 1 }}
          >
            <p>
              <b>{n.title}</b>
            </p>
            <p className="small">{n.message}</p>
            <p className="small">{new Date(n.createdAt).toLocaleString()}</p>
          </div>
        ))
      )}
    </div>
  );
}