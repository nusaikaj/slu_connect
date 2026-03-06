// src/pages/Chat.jsx
import React, { useEffect, useMemo, useRef, useState } from "react";
import api from "../api/axios";
import { io } from "socket.io-client";

const SOCKET_URL = "http://localhost:5000";

export default function Chat() {
  const [loading, setLoading] = useState(true);
  const [convos, setConvos] = useState([]);
  const [activeId, setActiveId] = useState(""); // conversation _id
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [err, setErr] = useState("");
  const [me, setMe] = useState(null);

  const socketRef = useRef(null);
  const bottomRef = useRef(null);

  const activeConvo = useMemo(
    () => convos.find((c) => c._id === activeId),
    [convos, activeId]
  );

  const scrollToBottom = () => bottomRef.current?.scrollIntoView({ behavior: "smooth" });

  // Load current user
  const loadMe = async () => {
    const res = await api.get("/auth/me"); // GET /api/auth/me
    setMe(res.data);
  };

  // Load my convos
  const loadConversations = async () => {
    const res = await api.get("/chat/conversations-with-users"); // GET /api/chat/conversations-with-users
    const data = Array.isArray(res.data) ? res.data : [];
    setConvos(data);

    if (!activeId && data.length > 0) {
      setActiveId(data[0]._id); // ✅ backend gives _id
    }
  };

  // Load messages
  const loadMessages = async (conversationId) => {
    if (!conversationId) return;
    const res = await api.get(`/chat/messages/${conversationId}`); // GET /api/chat/messages/:conversationId
    const data = Array.isArray(res.data) ? res.data : [];
    setMessages(data);
    setTimeout(scrollToBottom, 100);
  };

  // Send message (use FormData because multer route is used)
  const sendMessage = async () => {
    setErr("");
    const msg = text.trim();

    if (!activeId) return setErr("Select a conversation first");
    if (!msg) return;

    try {
      const fd = new FormData();
      fd.append("conversationId", activeId);
      fd.append("text", msg);

      const res = await api.post("/chat/messages", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      const saved = res.data;
      setMessages((prev) => [...prev, saved]);
      setText("");
      setTimeout(scrollToBottom, 50);

      socketRef.current?.emit("message", { conversationId: activeId, message: saved });
    } catch (e) {
      setErr(e?.response?.data?.message || "Failed to send message");
    }
  };

  // Init
  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        await loadMe();
        await loadConversations();
      } catch (e) {
        setErr(e?.response?.data?.message || "Failed to load chat");
      } finally {
        setLoading(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // When active conversation changes
  useEffect(() => {
    if (!activeId) return;

    loadMessages(activeId);

    // create socket once
    if (!socketRef.current) {
      socketRef.current = io(SOCKET_URL, {
        transports: ["websocket", "polling"],
      });

      socketRef.current.on("message", (m) => {
        setMessages((prev) => [...prev, m]);
        setTimeout(scrollToBottom, 50);
      });
    }

    socketRef.current.emit("join", activeId);

    return () => {
      socketRef.current?.emit("leave", activeId);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeId]);

  // Cleanup
  useEffect(() => {
    return () => {
      socketRef.current?.disconnect();
      socketRef.current = null;
    };
  }, []);

  if (loading) {
    return (
      <div className="page">
        <div className="panel">Loading chat...</div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="panel" style={{ display: "grid", gridTemplateColumns: "320px 1fr", gap: 14 }}>
        {/* LEFT */}
        <div style={{ borderRight: "1px solid rgba(255,255,255,.08)", paddingRight: 12 }}>
          <h2 style={{ marginTop: 0 }}>💬 Chat</h2>
          <p className="muted" style={{ marginTop: -6 }}>
            Select a conversation
          </p>

          {convos.length === 0 ? (
            <div className="muted">No conversations yet. Add a friend and start DM.</div>
          ) : (
            <div style={{ display: "grid", gap: 10 }}>
              {convos.map((c) => (
                <button
                  key={c._id}
                  className="cardRow"
                  onClick={() => setActiveId(c._id)}
                  style={{
                    cursor: "pointer",
                    textAlign: "left",
                    background: c._id === activeId ? "rgba(255,255,255,.10)" : "rgba(255,255,255,.05)",
                  }}
                >
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 800 }}>{c.title || "Conversation"}</div>
                    <div className="muted" style={{ fontSize: 12 }}>
                      {c.otherUser?.uniqueId || ""}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* RIGHT */}
        <div style={{ display: "flex", flexDirection: "column", minHeight: 520 }}>
          <div style={{ marginBottom: 10 }}>
            <div style={{ fontWeight: 900, fontSize: 18 }}>
              {activeConvo?.title ? activeConvo.title : "Select a chat"}
            </div>
            {err ? <div className="toast" style={{ marginTop: 10 }}>{err}</div> : null}
          </div>

          <div
            style={{
              flex: 1,
              overflow: "auto",
              padding: 12,
              borderRadius: 16,
              border: "1px solid rgba(255,255,255,.08)",
              background: "rgba(0,0,0,.18)",
            }}
          >
            {messages.length === 0 ? (
              <div className="muted">No messages yet.</div>
            ) : (
              messages.map((m) => {
                const mine = me && (m.senderId === me._id);
                return (
                  <div
                    key={m._id}
                    style={{
                      display: "flex",
                      justifyContent: mine ? "flex-end" : "flex-start",
                      marginBottom: 10,
                    }}
                  >
                    <div
                      style={{
                        maxWidth: "70%",
                        padding: "10px 12px",
                        borderRadius: 14,
                        border: "1px solid rgba(255,255,255,.10)",
                        background: mine
                          ? "linear-gradient(90deg,#ff3d7f,#7c3aed)"
                          : "rgba(255,255,255,.08)",
                      }}
                    >
                      <div style={{ whiteSpace: "pre-wrap" }}>{m.text}</div>

                      {m.fileUrl ? (
                        <div style={{ marginTop: 8 }}>
                          <a
                            href={`http://localhost:5000${m.fileUrl}`}
                            target="_blank"
                            rel="noreferrer"
                            style={{ color: "#fff", textDecoration: "underline" }}
                          >
                            📎 {m.fileName || "Attachment"}
                          </a>
                        </div>
                      ) : null}

                      <div className="muted" style={{ fontSize: 11, marginTop: 6 }}>
                        {m.createdAt ? new Date(m.createdAt).toLocaleString() : ""}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
            <div ref={bottomRef} />
          </div>

          {/* INPUT */}
          <div style={{ display: "flex", gap: 10, marginTop: 12 }}>
            <input
              className="input"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Type a message..."
              onKeyDown={(e) => {
                if (e.key === "Enter") sendMessage();
              }}
              disabled={!activeId}
            />
            <button className="btn" onClick={sendMessage} disabled={!activeId || !text.trim()}>
              Send
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}