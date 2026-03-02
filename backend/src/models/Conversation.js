const mongoose = require("mongoose");

const conversationSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ["dm", "group"], default: "dm" },
    members: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    title: { type: String },
    lastMessageAt: { type: Date },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Conversation", conversationSchema);