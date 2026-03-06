const fs = require("fs");
const path = require("path");
const Question = require("../models/Question");
const Answer = require("../models/Answer");
const Notification = require("../models/Notification");

exports.createQuestion = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { title, body, tags } = req.body;

    if (!title || !body) {
      return res.status(400).json({ message: "title and body required" });
    }

    const file = req.file;

    const q = await Question.create({
      userId,
      title,
      body,
      tags: Array.isArray(tags) ? tags : [],
      fileUrl: file ? `/uploads/${file.filename}` : "",
      fileName: file ? file.originalname : "",
      fileType: file ? file.mimetype : "",
    });

    res.status(201).json(q);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

exports.listQuestions = async (req, res) => {
  try {
    const items = await Question.find()
      .populate("userId", "fullName uniqueId role")
      .sort({ createdAt: -1 })
      .limit(60);

    res.json(items);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

exports.getQuestion = async (req, res) => {
  try {
    const q = await Question.findById(req.params.id).populate(
      "userId",
      "fullName uniqueId role"
    );

    if (!q) return res.status(404).json({ message: "Question not found" });

    const answers = await Answer.find({ questionId: q._id }).populate(
      "userId",
      "fullName uniqueId role"
    );

    res.json({ question: q, answers });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

exports.addAnswer = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { body } = req.body;
    const questionId = req.params.id;

    if (!body) return res.status(400).json({ message: "body required" });

    const q = await Question.findById(questionId);
    if (!q) return res.status(404).json({ message: "Question not found" });

    const ans = await Answer.create({ questionId, userId, body });

    if (q.userId.toString() !== userId) {
      await Notification.create({
        userId: q.userId,
        type: "qa_answer",
        title: "New answer to your question",
        message: `Someone answered: ${q.title}`,
        meta: { questionId: q._id.toString() },
      });
    }

    res.status(201).json(ans);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// ✅ delete question + its answers + uploaded file
exports.deleteQuestion = async (req, res) => {
  try {
    const userId = req.user.userId;
    const questionId = req.params.id;

    const q = await Question.findById(questionId);
    if (!q) return res.status(404).json({ message: "Question not found" });

    if (q.userId.toString() !== userId) {
      return res.status(403).json({ message: "Not allowed" });
    }

    // delete uploaded file if exists
    if (q.fileUrl) {
      const filePath = path.join(__dirname, "..", q.fileUrl.replace(/^\//, ""));
      if (fs.existsSync(filePath)) {
        try {
          fs.unlinkSync(filePath);
        } catch (e) {
          console.log("File delete warning:", e.message);
        }
      }
    }

    await Answer.deleteMany({ questionId: q._id });
    await Question.findByIdAndDelete(questionId);

    res.json({ message: "Question deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};