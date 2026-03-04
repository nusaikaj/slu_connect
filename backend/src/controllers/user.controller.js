const User = require("../models/User");

exports.searchUsers = async (req, res) => {
  try {
    const meId = req.user.userId;
    const q = (req.query.q || "").trim();
    if (!q) return res.json([]);

    const users = await User.find({
      _id: { $ne: meId },
      $or: [
        { fullName: { $regex: q, $options: "i" } },
        { uniqueId: { $regex: q, $options: "i" } },
        { email: { $regex: q, $options: "i" } },
      ],
    })
      .select("fullName uniqueId role university faculty email")
      .limit(20);

    res.json(users);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};