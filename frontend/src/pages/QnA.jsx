import React, { useEffect, useState } from "react";
import api from "../api/axios";

export default function QnA() {
  const [questions, setQuestions] = useState([]);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [file, setFile] = useState(null);

  const [answerBody, setAnswerBody] = useState({});
  const [openQuestionId, setOpenQuestionId] = useState(null);
  const [answers, setAnswers] = useState({});
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const [me, setMe] = useState(null);

  const loadMe = async () => {
    try {
      const res = await api.get("/auth/me");
      setMe(res.data);
    } catch {}
  };

  const loadQuestions = async () => {
    try {
      const res = await api.get("/qa/questions");
      setQuestions(Array.isArray(res.data) ? res.data : []);
    } catch (e) {
      setMsg(e?.response?.data?.message || "Failed to load questions");
    }
  };

  const loadQuestionDetails = async (id) => {
    try {
      const res = await api.get(`/qa/questions/${id}`);
      setAnswers((prev) => ({
        ...prev,
        [id]: res.data?.answers || [],
      }));
    } catch (e) {
      setMsg(e?.response?.data?.message || "Failed to load answers");
    }
  };

  useEffect(() => {
    loadMe();
    loadQuestions();
  }, []);

  const postQuestion = async () => {
    setMsg("");

    if (!title.trim() || !body.trim()) {
      setMsg("Title and question body are required");
      return;
    }

    try {
      setLoading(true);

      const formData = new FormData();
      formData.append("title", title.trim());
      formData.append("body", body.trim());
      if (file) formData.append("file", file);

      await api.post("/qa/questions", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setTitle("");
      setBody("");
      setFile(null);
      setMsg("✅ Question posted successfully");
      loadQuestions();
    } catch (e) {
      setMsg(e?.response?.data?.message || "Post failed");
    } finally {
      setLoading(false);
    }
  };

  const postAnswer = async (questionId) => {
    setMsg("");

    const text = (answerBody[questionId] || "").trim();
    if (!text) {
      setMsg("Answer body is required");
      return;
    }

    try {
      await api.post(`/qa/questions/${questionId}/answers`, { body: text });
      setAnswerBody((prev) => ({ ...prev, [questionId]: "" }));
      setMsg("✅ Answer posted successfully");
      await loadQuestionDetails(questionId);
    } catch (e) {
      setMsg(e?.response?.data?.message || "Answer failed");
    }
  };

  const deleteQuestion = async (questionId) => {
    const ok = window.confirm("Are you sure you want to delete this post?");
    if (!ok) return;

    try {
      await api.delete(`/qa/questions/${questionId}`);
      setMsg("✅ Question deleted");
      if (openQuestionId === questionId) setOpenQuestionId(null);
      loadQuestions();
    } catch (e) {
      setMsg(e?.response?.data?.message || "Delete failed");
    }
  };

  const toggleAnswers = async (questionId) => {
    if (openQuestionId === questionId) {
      setOpenQuestionId(null);
      return;
    }

    setOpenQuestionId(questionId);
    if (!answers[questionId]) {
      await loadQuestionDetails(questionId);
    }
  };

  const renderMedia = (q) => {
    if (!q.fileUrl) return null;

    const fullUrl = `http://localhost:5000${q.fileUrl}`;
    const isImage = q.fileType?.startsWith("image/");

    if (isImage) {
      return (
        <div style={{ marginTop: 12 }}>
          <img
            src={fullUrl}
            alt={q.fileName || "attachment"}
            style={{
              maxWidth: "260px",
              width: "100%",
              borderRadius: "12px",
              border: "1px solid rgba(255,255,255,.1)",
            }}
          />
          <div style={{ marginTop: 8 }}>
            <a href={fullUrl} target="_blank" rel="noreferrer">
              View Image
            </a>
          </div>
        </div>
      );
    }

    return (
      <div style={{ marginTop: 12 }}>
        <a href={fullUrl} target="_blank" rel="noreferrer">
          📎 {q.fileName || "View Attachment"}
        </a>
      </div>
    );
  };

  return (
    <div className="page">
      <div className="card">
        <h2>❓ Q&A</h2>

        {msg ? <div className="alert">{msg}</div> : null}

        <div className="form" style={{ marginTop: 12 }}>
          <input
            className="input"
            placeholder="Question title..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />

          <textarea
            className="input"
            style={{ minHeight: 160, resize: "vertical" }}
            placeholder="Describe your question..."
            value={body}
            onChange={(e) => setBody(e.target.value)}
          />

          <div style={{ marginTop: 8 }}>
            <label style={{ display: "block", marginBottom: 6 }}>
              Add photo / file / media (optional)
            </label>
            <input
              type="file"
              accept="image/*,.pdf,.doc,.docx,.txt,.zip"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
            />
            {file ? (
              <div className="small" style={{ marginTop: 6 }}>
                Selected: {file.name}
              </div>
            ) : null}
          </div>

          <button className="btn" onClick={postQuestion} disabled={loading}>
            {loading ? "Posting..." : "Post Question"}
          </button>
        </div>
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <h3>Recent Questions</h3>

        {questions.length === 0 ? (
          <p className="small">No questions yet.</p>
        ) : (
          questions.map((q) => {
            const isOwner =
              me && (q.userId?._id === me._id || q.userId?.toString?.() === me._id);

            return (
              <div key={q._id} className="card" style={{ marginTop: 12 }}>
                <h4 style={{ marginBottom: 8 }}>{q.title}</h4>
                <p>{q.body}</p>

                {renderMedia(q)}

                <div className="small" style={{ marginBottom: 10 }}>
                  By {q.userId?.fullName || "Unknown user"} •{" "}
                  {q.createdAt ? new Date(q.createdAt).toLocaleString() : ""}
                </div>

                <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                  <button className="btn ghost" onClick={() => toggleAnswers(q._id)}>
                    {openQuestionId === q._id ? "Hide Answers" : "View Answers"}
                  </button>

                  {isOwner ? (
                    <button
                      className="btn ghost"
                      onClick={() => deleteQuestion(q._id)}
                    >
                      🗑 Delete Post
                    </button>
                  ) : null}
                </div>

                {openQuestionId === q._id && (
                  <div style={{ marginTop: 14 }}>
                    <h5>Answers</h5>

                    {!answers[q._id] || answers[q._id].length === 0 ? (
                      <p className="small">No answers yet.</p>
                    ) : (
                      answers[q._id].map((a) => (
                        <div key={a._id} className="card" style={{ marginTop: 8 }}>
                          <p>{a.body}</p>
                          <div className="small">
                            By {a.userId?.fullName || "Unknown user"}
                          </div>
                        </div>
                      ))
                    )}

                    <div style={{ marginTop: 12 }}>
                      <textarea
                        className="input"
                        style={{ minHeight: 90, resize: "vertical" }}
                        placeholder="Write your answer..."
                        value={answerBody[q._id] || ""}
                        onChange={(e) =>
                          setAnswerBody((prev) => ({
                            ...prev,
                            [q._id]: e.target.value,
                          }))
                        }
                      />
                      <button
                        className="btn"
                        style={{ marginTop: 8 }}
                        onClick={() => postAnswer(q._id)}
                      >
                        Post Answer
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}