require("dotenv").config();
const express = require("express");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");
const path = require("path");

const connectDB = require("./src/config/db");

const authRoutes = require("./src/routes/auth.routes");
const userRoutes = require("./src/routes/user.routes");
const connectionRoutes = require("./src/routes/connection.routes");
const chatRoutes = require("./src/routes/chat.routes");
const qaRoutes = require("./src/routes/qa.routes");
const notificationRoutes = require("./src/routes/notification.routes");

const app = express();

// ✅ CORS (important: allow Authorization header + credentials)
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// ✅ handle preflight
app.options("*", cors());

app.use(express.json());

// serve uploaded files
app.use("/uploads", express.static(path.join(__dirname, "src", "uploads")));

app.get("/", (req, res) =>
  res.json({ status: "OK", message: "SLU Connect API running" })
);

// ✅ Routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/connections", connectionRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/qa", qaRoutes);
app.use("/api/notifications", notificationRoutes);

// ✅ Socket server
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    credentials: true,
    methods: ["GET", "POST"],
  },
  transports: ["websocket", "polling"],
});

// ✅ Debug socket errors (very helpful)
io.engine.on("connection_error", (err) => {
  console.log("SOCKET ERROR:", err.code, err.message);
});

io.on("connection", (socket) => {
  console.log("✅ Socket connected:", socket.id);

  socket.on("join", (conversationId) => socket.join(conversationId));
  socket.on("leave", (conversationId) => socket.leave(conversationId));

  socket.on("typing", ({ conversationId, userName, isTyping }) => {
    socket.to(conversationId).emit("typing", { userName, isTyping });
  });

  socket.on("delivered", ({ conversationId, userId }) => {
    socket.to(conversationId).emit("delivered", { userId });
  });

  socket.on("read", ({ conversationId, userId }) => {
    socket.to(conversationId).emit("read", { userId });
  });

  socket.on("message", ({ conversationId, message }) => {
    socket.to(conversationId).emit("message", message);
  });

  socket.on("disconnect", () => {
    console.log("❌ Socket disconnected:", socket.id);
  });
});

const PORT = process.env.PORT || 5000;

(async () => {
  await connectDB();
  server.listen(PORT, () =>
    console.log(`🚀 Backend running: http://localhost:${PORT}`)
  );
})();