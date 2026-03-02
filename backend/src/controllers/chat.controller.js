const Conversation = require("../models/Conversation");
const Message = require("../models/Message");
const Notification = require("../models/Notification");

// POST /api/chat/dm { userId }
exports.getOrCreateDM = async (req, res) => {
  const meId = req.user.userId;
  const { userId } = req.body;

  if (!userId) return res.status(400).json({ message: "userId required" });
  if (userId === meId) return res.status(400).json({ message: "Cannot chat with yourself" });

  let convo = await Conversation.findOne({
    type: "dm",
    members: { $all: [meId, userId] },
    $expr: { $eq: [{ $size: "$members" }, 2] },
  });

  if (!convo) convo = await Conversation.create({ type: "dm", members: [meId, userId] });
  res.json(convo);
};

// GET /api/chat/conversations-with-users
exports.myConversationsWithUsers = async (req, res) => {
  const meId = req.user.userId;

  const convos = await Conversation.find({ members: meId })
    .sort({ lastMessageAt: -1, updatedAt: -1 })
    .populate("members", "fullName uniqueId role");

  const result = convos.map((c) => {
    if (c.type === "dm") {
      const other = c.members.find((m) => m._id.toString() !== meId);
      return {
        _id: c._id,
        type: c.type,
        title: other ? `${other.fullName} (${other.uniqueId})` : "DM",
        otherUser: other || null,
        lastMessageAt: c.lastMessageAt,
        updatedAt: c.updatedAt,
      };
    }
    return {
      _id: c._id,
      type: c.type,
      title: c.title || "Group",
      members: c.members,
      lastMessageAt: c.lastMessageAt,
      updatedAt: c.updatedAt,
    };
  });

  res.json(result);
};

// GET /api/chat/messages/:conversationId
exports.getMessages = async (req, res) => {
  const meId = req.user.userId;
  const { conversationId } = req.params;

  const convo = await Conversation.findById(conversationId);
  if (!convo) return res.status(404).json({ message: "Conversation not found" });
  if (!convo.members.map(String).includes(meId)) return res.status(403).json({ message: "Not allowed" });

  const msgs = await Message.find({ conversationId }).sort({ createdAt: 1 }).limit(300);
  res.json(msgs);
};

// POST /api/chat/messages (multipart: conversationId, text, file)
exports.createMessage = async (req, res) => {
  try {
    const meId = req.user.userId;
    const { conversationId, text } = req.body;

    const convo = await Conversation.findById(conversationId);
    if (!convo) return res.status(404).json({ message: "Conversation not found" });
    if (!convo.members.map(String).includes(meId)) return res.status(403).json({ message: "Not allowed" });

    const file = req.file;
    const fileUrl = file ? `/uploads/${file.filename}` : "";
    const fileName = file ? file.originalname : "";

    const others = convo.members.map(String).filter((id) => id !== meId);

    const msg = await Message.create({
      conversationId,
      senderId: meId,
      text: text || "",
      fileUrl,
      fileName,
      receipts: others.map((uid) => ({ userId: uid, deliveredAt: null, readAt: null })),
    });

    convo.lastMessageAt = new Date();
    await convo.save();

    // notify other members
    await Promise.all(
      others.map((uid) =>
        Notification.create({
          userId: uid,
          type: "chat_message",
          title: "New message",
          message: "You received a new message",
          meta: { conversationId: convo._id.toString() },
        })
      )
    );

    res.status(201).json(msg);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// POST /api/chat/delivered/:conversationId
exports.markConversationDelivered = async (req, res) => {
  try {
    const meId = req.user.userId;
    const { conversationId } = req.params;

    const convo = await Conversation.findById(conversationId);
    if (!convo) return res.status(404).json({ message: "Conversation not found" });
    if (!convo.members.map(String).includes(meId)) return res.status(403).json({ message: "Not allowed" });

    await Message.updateMany(
      {
        conversationId,
        senderId: { $ne: meId },
        receipts: { $elemMatch: { userId: meId, deliveredAt: null } },
      },
      { $set: { "receipts.$[r].deliveredAt": new Date() } },
      { arrayFilters: [{ "r.userId": meId, "r.deliveredAt": null }] }
    );

    res.json({ message: "Delivered updated" });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// POST /api/chat/read/:conversationId
exports.markConversationRead = async (req, res) => {
  try {
    const meId = req.user.userId;
    const { conversationId } = req.params;

    const convo = await Conversation.findById(conversationId);
    if (!convo) return res.status(404).json({ message: "Conversation not found" });
    if (!convo.members.map(String).includes(meId)) return res.status(403).json({ message: "Not allowed" });

    // delivered first
    await Message.updateMany(
      {
        conversationId,
        senderId: { $ne: meId },
        receipts: { $elemMatch: { userId: meId, deliveredAt: null } },
      },
      { $set: { "receipts.$[r].deliveredAt": new Date() } },
      { arrayFilters: [{ "r.userId": meId, "r.deliveredAt": null }] }
    );

    // read
    await Message.updateMany(
      {
        conversationId,
        senderId: { $ne: meId },
        receipts: { $elemMatch: { userId: meId, readAt: null } },
      },
      { $set: { "receipts.$[r].readAt": new Date() } },
      { arrayFilters: [{ "r.userId": meId, "r.readAt": null }] }
    );

    res.json({ message: "Read updated" });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// GET /api/chat/messages/:conversationId/search?q=...
exports.searchMessages = async (req, res) => {
  const meId = req.user.userId;
  const { conversationId } = req.params;
  const q = (req.query.q || "").trim();
  if (!q) return res.json([]);

  const convo = await Conversation.findById(conversationId);
  if (!convo) return res.status(404).json({ message: "Conversation not found" });
  if (!convo.members.map(String).includes(meId)) return res.status(403).json({ message: "Not allowed" });

  const results = await Message.find({
    conversationId,
    text: { $regex: q, $options: "i" },
  })
    .sort({ createdAt: -1 })
    .limit(50);

  res.json(results);
};