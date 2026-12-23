// Question.js
const mongoose = require("mongoose");
const questionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: true, trim: true },
    body: { type: String, required: true },
    tags: [{ type: String }],
    status: { type: String, enum: ["open", "solved"], default: "open" },
    fileUrl: { type: String, default: "" },
    fileName: { type: String, default: "" },
    fileType: { type: String, default: "" },
  },
  { timestamps: true }
);
module.exports = mongoose.model("Question", questionSchema);
